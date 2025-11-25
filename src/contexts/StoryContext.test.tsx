import React from 'react';
import { render, act, renderHook } from '@testing-library/react';
import { StoryProvider, useStoryContext, useStoryNavigation, useStoryViewer } from './StoryContext';
import { StoryCollection, StoryCreator, StoryItem } from '../types/stories';

// Mock data helpers
const createMockCreator = (id: string): StoryCreator => ({
    id,
    username: `user${id}`,
    displayName: `User ${id}`,
    avatarUrl: `https://example.com/avatar${id}.jpg`,
    isVerified: false
});

const createMockStory = (id: string, duration: number = 5000): StoryItem => ({
    id,
    type: 'image',
    contentUrl: `https://example.com/story${id}.jpg`,
    duration,
    createdAt: new Date(),
    metadata: { tags: [], mentions: [] }
});

const createMockCollection = (id: string, storyCount: number): StoryCollection => ({
    id,
    creator: createMockCreator(id),
    stories: Array.from({ length: storyCount }, (_, i) =>
        createMockStory(`${id}-story-${i}`)
    ),
    createdAt: new Date(),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
});

// Wrapper component for testing
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <StoryProvider persistState={false}>
        {children}
    </StoryProvider>
);

describe('StoryContext', () => {
    beforeEach(() => {
        // Clear sessionStorage before each test
        sessionStorage.clear();
    });

    describe('useStoryContext', () => {
        it('should throw error when used outside provider', () => {
            // Suppress console.error for this test since we expect an error
            const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => { });

            expect(() => {
                renderHook(() => useStoryContext());
            }).toThrow('useStoryContext must be used within a StoryProvider');

            consoleSpy.mockRestore();
        });

        it('should provide initial state', () => {
            const { result } = renderHook(() => useStoryContext(), {
                wrapper: TestWrapper
            });

            expect(result.current.state.collections).toEqual([]);
            expect(result.current.state.currentCollectionIndex).toBe(0);
            expect(result.current.state.currentStoryIndex).toBe(0);
            expect(result.current.state.isPlaying).toBe(false);
            expect(result.current.state.isViewerOpen).toBe(false);
        });
    });

    describe('useStoryViewer', () => {
        it('should open viewer with collections', () => {
            const mockCollections = [
                createMockCollection('collection1', 2),
                createMockCollection('collection2', 3)
            ];

            const { result } = renderHook(() => useStoryViewer(), {
                wrapper: TestWrapper
            });

            act(() => {
                result.current.openViewer(mockCollections);
            });

            expect(result.current.isViewerOpen).toBe(true);
            expect(result.current.collections).toEqual(mockCollections);
            expect(result.current.currentCollection).toEqual(mockCollections[0]);
            expect(result.current.currentStory).toEqual(mockCollections[0].stories[0]);
        });

        it('should close viewer', () => {
            const mockCollections = [createMockCollection('collection1', 2)];

            const { result } = renderHook(() => useStoryViewer(), {
                wrapper: TestWrapper
            });

            act(() => {
                result.current.openViewer(mockCollections);
            });

            expect(result.current.isViewerOpen).toBe(true);

            act(() => {
                result.current.closeViewer();
            });

            expect(result.current.isViewerOpen).toBe(false);
        });

        it('should open viewer at specific position', () => {
            const mockCollections = [
                createMockCollection('collection1', 2),
                createMockCollection('collection2', 3)
            ];

            const { result } = renderHook(() => useStoryViewer(), {
                wrapper: TestWrapper
            });

            act(() => {
                result.current.openViewer(mockCollections, {
                    collectionId: 'collection2',
                    storyId: 'collection2-story-1'
                });
            });

            expect(result.current.isViewerOpen).toBe(true);
            expect(result.current.currentCollection).toEqual(mockCollections[1]);
            expect(result.current.currentStory).toEqual(mockCollections[1].stories[1]);
        });
    });

    describe('useStoryNavigation', () => {
        it('should navigate next within collection', () => {
            const mockCollections = [createMockCollection('collection1', 3)];

            const { result } = renderHook(() => {
                const viewer = useStoryViewer();
                const nav = useStoryNavigation();
                return { viewer, nav };
            }, {
                wrapper: TestWrapper
            });

            act(() => {
                result.current.viewer.openViewer(mockCollections);
            });

            expect(result.current.viewer.currentStory?.id).toBe('collection1-story-0');

            act(() => {
                result.current.nav.navigateNext();
            });

            expect(result.current.viewer.currentStory?.id).toBe('collection1-story-1');
        });

        it('should navigate to next collection', () => {
            const mockCollections = [
                createMockCollection('collection1', 2),
                createMockCollection('collection2', 2)
            ];

            const { result } = renderHook(() => {
                const viewer = useStoryViewer();
                const nav = useStoryNavigation();
                return { viewer, nav };
            }, {
                wrapper: TestWrapper
            });

            act(() => {
                result.current.viewer.openViewer(mockCollections);
            });

            // Navigate to end of first collection
            act(() => {
                result.current.nav.navigateNext(); // story 1
                result.current.nav.navigateNext(); // should move to collection 2
            });

            expect(result.current.viewer.currentCollection?.id).toBe('collection2');
            expect(result.current.viewer.currentStory?.id).toBe('collection2-story-0');
        });

        it('should close viewer when navigating past last story', () => {
            const mockCollections = [createMockCollection('collection1', 1)];

            const { result } = renderHook(() => {
                const viewer = useStoryViewer();
                const nav = useStoryNavigation();
                return { viewer, nav };
            }, {
                wrapper: TestWrapper
            });

            act(() => {
                result.current.viewer.openViewer(mockCollections);
            });

            expect(result.current.viewer.isViewerOpen).toBe(true);

            act(() => {
                result.current.nav.navigateNext(); // Should close viewer
            });

            expect(result.current.viewer.isViewerOpen).toBe(false);
        });

        it('should navigate previous within collection', () => {
            const mockCollections = [createMockCollection('collection1', 3)];

            const { result } = renderHook(() => {
                const viewer = useStoryViewer();
                const nav = useStoryNavigation();
                return { viewer, nav };
            }, {
                wrapper: TestWrapper
            });

            act(() => {
                result.current.viewer.openViewer(mockCollections);
                result.current.nav.navigateNext(); // Move to story 1
            });

            expect(result.current.viewer.currentStory?.id).toBe('collection1-story-1');

            act(() => {
                result.current.nav.navigatePrevious();
            });

            expect(result.current.viewer.currentStory?.id).toBe('collection1-story-0');
        });

        it('should jump to specific story', () => {
            const mockCollections = [
                createMockCollection('collection1', 2),
                createMockCollection('collection2', 3)
            ];

            const { result } = renderHook(() => {
                const viewer = useStoryViewer();
                const nav = useStoryNavigation();
                return { viewer, nav };
            }, {
                wrapper: TestWrapper
            });

            act(() => {
                result.current.viewer.openViewer(mockCollections);
            });

            act(() => {
                result.current.nav.jumpToStory('collection2', 'collection2-story-2');
            });

            expect(result.current.viewer.currentCollection?.id).toBe('collection2');
            expect(result.current.viewer.currentStory?.id).toBe('collection2-story-2');
        });
    });

    describe('state management', () => {
        it('should update playing state', () => {
            const { result: contextResult } = renderHook(() => useStoryContext(), {
                wrapper: TestWrapper
            });

            expect(contextResult.current.state.isPlaying).toBe(false);

            act(() => {
                contextResult.current.setPlaying(true);
            });

            expect(contextResult.current.state.isPlaying).toBe(true);
        });

        it('should update progress', () => {
            const { result: contextResult } = renderHook(() => useStoryContext(), {
                wrapper: TestWrapper
            });

            expect(contextResult.current.state.progress).toBe(0);

            act(() => {
                contextResult.current.setProgress(50);
            });

            expect(contextResult.current.state.progress).toBe(50);
        });

        it('should update loading states', () => {
            const { result: contextResult } = renderHook(() => useStoryContext(), {
                wrapper: TestWrapper
            });

            act(() => {
                contextResult.current.setLoadingState('story1', 'loading');
            });

            expect(contextResult.current.state.loadingStates['story1']).toBe('loading');

            act(() => {
                contextResult.current.setLoadingState('story1', 'loaded');
            });

            expect(contextResult.current.state.loadingStates['story1']).toBe('loaded');
        });
    });
});