import { renderHook, act } from '@testing-library/react';
import { useViewTracking } from './useViewTracking';
import { viewTrackingService } from '../services/stories/ViewTrackingService';
import { useStoryContext } from '../contexts/StoryContext';
import { StoryCollection, StoryItem } from '../types/stories';

// Mock the dependencies
jest.mock('../services/stories/ViewTrackingService');
jest.mock('../contexts/StoryContext');

const mockViewTrackingService = viewTrackingService as jest.Mocked<typeof viewTrackingService>;
const mockUseStoryContext = useStoryContext as jest.MockedFunction<typeof useStoryContext>;

// Mock story data
const mockStoryItem: StoryItem = {
    id: 'story1',
    type: 'image',
    contentUrl: 'https://example.com/image.jpg',
    duration: 5000,
    createdAt: new Date('2024-01-01T10:00:00Z')
};

const mockCollection: StoryCollection = {
    id: 'collection1',
    creator: {
        id: 'creator1',
        username: 'creator',
        displayName: 'Creator',
        avatarUrl: 'https://example.com/creator.jpg',
        isVerified: false
    },
    stories: [mockStoryItem],
    createdAt: new Date('2024-01-01T09:00:00Z'),
    expiresAt: new Date('2024-01-02T09:00:00Z')
};

const mockStoryContextState = {
    collections: [mockCollection],
    currentCollectionIndex: 0,
    currentStoryIndex: 0,
    isPlaying: true,
    progress: 0,
    loadingStates: {},
    navigationService: {} as any,
    isViewerOpen: true
};

describe('useViewTracking', () => {
    const mockViewerOptions = {
        viewerId: 'viewer1',
        viewerUsername: 'viewer_user',
        viewerAvatarUrl: 'https://example.com/viewer.jpg'
    };

    beforeEach(() => {
        jest.clearAllMocks();

        // Setup default mock implementations
        mockUseStoryContext.mockReturnValue({
            state: mockStoryContextState,
            dispatch: jest.fn(),
            navigateNext: jest.fn(),
            navigatePrevious: jest.fn(),
            jumpToStory: jest.fn(),
            setPlaying: jest.fn(),
            setProgress: jest.fn(),
            setLoadingState: jest.fn(),
            closeViewer: jest.fn(),
            openViewer: jest.fn(),
            getCurrentPosition: jest.fn(),
            calculateProgress: jest.fn()
        });

        mockViewTrackingService.recordView.mockImplementation(() => { });
        mockViewTrackingService.getViewers.mockReturnValue([]);
        mockViewTrackingService.getViewCount.mockReturnValue(0);
        mockViewTrackingService.hasUserViewed.mockReturnValue(false);
        mockViewTrackingService.clearSessionViews.mockImplementation(() => { });
        mockViewTrackingService.getAllViews.mockReturnValue({});
    });

    describe('Basic Functionality', () => {
        it('should provide all expected methods', () => {
            const { result } = renderHook(() => useViewTracking(mockViewerOptions));

            expect(result.current).toHaveProperty('recordView');
            expect(result.current).toHaveProperty('getViewers');
            expect(result.current).toHaveProperty('getViewCount');
            expect(result.current).toHaveProperty('getCurrentStoryViewers');
            expect(result.current).toHaveProperty('getCurrentStoryViewCount');
            expect(result.current).toHaveProperty('hasViewed');
            expect(result.current).toHaveProperty('hasViewedCurrent');
            expect(result.current).toHaveProperty('clearViews');
            expect(result.current).toHaveProperty('getAllViews');
        });

        it('should record view for current story', () => {
            const { result } = renderHook(() => useViewTracking(mockViewerOptions));

            act(() => {
                result.current.recordView();
            });

            expect(mockViewTrackingService.recordView).toHaveBeenCalledWith(
                'story1',
                'viewer1',
                'viewer_user',
                'https://example.com/viewer.jpg'
            );
        });

        it('should record view for specific story', () => {
            const { result } = renderHook(() => useViewTracking(mockViewerOptions));

            act(() => {
                result.current.recordView('story2');
            });

            expect(mockViewTrackingService.recordView).toHaveBeenCalledWith(
                'story2',
                'viewer1',
                'viewer_user',
                'https://example.com/viewer.jpg'
            );
        });
    });

    describe('View Retrieval', () => {
        it('should get viewers for specific story', () => {
            const mockViewers = [
                {
                    storyId: 'story1',
                    viewerId: 'viewer1',
                    viewerUsername: 'viewer1',
                    viewerAvatarUrl: 'https://example.com/viewer1.jpg',
                    viewedAt: new Date(),
                    sessionId: 'session1'
                }
            ];
            mockViewTrackingService.getViewers.mockReturnValue(mockViewers);

            const { result } = renderHook(() => useViewTracking(mockViewerOptions));

            const viewers = result.current.getViewers('story1');
            expect(viewers).toEqual(mockViewers);
            expect(mockViewTrackingService.getViewers).toHaveBeenCalledWith('story1');
        });

        it('should get view count for specific story', () => {
            mockViewTrackingService.getViewCount.mockReturnValue(5);

            const { result } = renderHook(() => useViewTracking(mockViewerOptions));

            const count = result.current.getViewCount('story1');
            expect(count).toBe(5);
            expect(mockViewTrackingService.getViewCount).toHaveBeenCalledWith('story1');
        });

        it('should get viewers for current story', () => {
            const mockViewers = [
                {
                    storyId: 'story1',
                    viewerId: 'viewer1',
                    viewerUsername: 'viewer1',
                    viewerAvatarUrl: 'https://example.com/viewer1.jpg',
                    viewedAt: new Date(),
                    sessionId: 'session1'
                }
            ];
            mockViewTrackingService.getViewers.mockReturnValue(mockViewers);

            const { result } = renderHook(() => useViewTracking(mockViewerOptions));

            const viewers = result.current.getCurrentStoryViewers();
            expect(viewers).toEqual(mockViewers);
            expect(mockViewTrackingService.getViewers).toHaveBeenCalledWith('story1');
        });

        it('should return empty array for current story viewers when no current story', () => {
            mockUseStoryContext.mockReturnValue({
                state: {
                    ...mockStoryContextState,
                    collections: []
                },
                dispatch: jest.fn(),
                navigateNext: jest.fn(),
                navigatePrevious: jest.fn(),
                jumpToStory: jest.fn(),
                setPlaying: jest.fn(),
                setProgress: jest.fn(),
                setLoadingState: jest.fn(),
                closeViewer: jest.fn(),
                openViewer: jest.fn(),
                getCurrentPosition: jest.fn(),
                calculateProgress: jest.fn()
            });

            const { result } = renderHook(() => useViewTracking(mockViewerOptions));

            const viewers = result.current.getCurrentStoryViewers();
            expect(viewers).toEqual([]);
        });
    });

    describe('View Status Checking', () => {
        it('should check if user has viewed specific story', () => {
            mockViewTrackingService.hasUserViewed.mockReturnValue(true);

            const { result } = renderHook(() => useViewTracking(mockViewerOptions));

            const hasViewed = result.current.hasViewed('story1');
            expect(hasViewed).toBe(true);
            expect(mockViewTrackingService.hasUserViewed).toHaveBeenCalledWith('story1', 'viewer1');
        });

        it('should check if user has viewed current story', () => {
            mockViewTrackingService.hasUserViewed.mockReturnValue(false);

            const { result } = renderHook(() => useViewTracking(mockViewerOptions));

            const hasViewed = result.current.hasViewedCurrent();
            expect(hasViewed).toBe(false);
            expect(mockViewTrackingService.hasUserViewed).toHaveBeenCalledWith('story1', 'viewer1');
        });

        it('should return false for hasViewedCurrent when no current story', () => {
            mockUseStoryContext.mockReturnValue({
                state: {
                    ...mockStoryContextState,
                    collections: []
                },
                dispatch: jest.fn(),
                navigateNext: jest.fn(),
                navigatePrevious: jest.fn(),
                jumpToStory: jest.fn(),
                setPlaying: jest.fn(),
                setProgress: jest.fn(),
                setLoadingState: jest.fn(),
                closeViewer: jest.fn(),
                openViewer: jest.fn(),
                getCurrentPosition: jest.fn(),
                calculateProgress: jest.fn()
            });

            const { result } = renderHook(() => useViewTracking(mockViewerOptions));

            const hasViewed = result.current.hasViewedCurrent();
            expect(hasViewed).toBe(false);
        });
    });

    describe('Auto Recording', () => {
        beforeEach(() => {
            jest.useFakeTimers();
        });

        afterEach(() => {
            jest.useRealTimers();
        });

        it('should auto-record view after delay when story is playing', () => {
            mockViewTrackingService.hasUserViewed.mockReturnValue(false);

            renderHook(() => useViewTracking({
                ...mockViewerOptions,
                autoRecord: true,
                recordDelay: 1000
            }));

            // Should not record immediately
            expect(mockViewTrackingService.recordView).not.toHaveBeenCalled();

            // Fast-forward time
            act(() => {
                jest.advanceTimersByTime(1000);
            });

            // Should record after delay
            expect(mockViewTrackingService.recordView).toHaveBeenCalledWith(
                'story1',
                'viewer1',
                'viewer_user',
                'https://example.com/viewer.jpg'
            );
        });

        it('should not auto-record if user has already viewed the story', () => {
            mockViewTrackingService.hasUserViewed.mockReturnValue(true);

            renderHook(() => useViewTracking({
                ...mockViewerOptions,
                autoRecord: true,
                recordDelay: 1000
            }));

            act(() => {
                jest.advanceTimersByTime(1000);
            });

            expect(mockViewTrackingService.recordView).not.toHaveBeenCalled();
        });

        it('should not auto-record when story is not playing', () => {
            mockUseStoryContext.mockReturnValue({
                state: {
                    ...mockStoryContextState,
                    isPlaying: false
                },
                dispatch: jest.fn(),
                navigateNext: jest.fn(),
                navigatePrevious: jest.fn(),
                jumpToStory: jest.fn(),
                setPlaying: jest.fn(),
                setProgress: jest.fn(),
                setLoadingState: jest.fn(),
                closeViewer: jest.fn(),
                openViewer: jest.fn(),
                getCurrentPosition: jest.fn(),
                calculateProgress: jest.fn()
            });

            renderHook(() => useViewTracking({
                ...mockViewerOptions,
                autoRecord: true,
                recordDelay: 1000
            }));

            act(() => {
                jest.advanceTimersByTime(1000);
            });

            expect(mockViewTrackingService.recordView).not.toHaveBeenCalled();
        });

        it('should not auto-record when autoRecord is disabled', () => {
            renderHook(() => useViewTracking({
                ...mockViewerOptions,
                autoRecord: false,
                recordDelay: 1000
            }));

            act(() => {
                jest.advanceTimersByTime(1000);
            });

            expect(mockViewTrackingService.recordView).not.toHaveBeenCalled();
        });
    });

    describe('Utility Methods', () => {
        it('should clear all views', () => {
            const { result } = renderHook(() => useViewTracking(mockViewerOptions));

            act(() => {
                result.current.clearViews();
            });

            expect(mockViewTrackingService.clearSessionViews).toHaveBeenCalled();
        });

        it('should get all views for analytics', () => {
            const mockAllViews = {
                'story1': [
                    {
                        storyId: 'story1',
                        viewerId: 'viewer1',
                        viewerUsername: 'viewer1',
                        viewerAvatarUrl: 'https://example.com/viewer1.jpg',
                        viewedAt: new Date(),
                        sessionId: 'session1'
                    }
                ]
            };
            mockViewTrackingService.getAllViews.mockReturnValue(mockAllViews);

            const { result } = renderHook(() => useViewTracking(mockViewerOptions));

            const allViews = result.current.getAllViews();
            expect(allViews).toEqual(mockAllViews);
            expect(mockViewTrackingService.getAllViews).toHaveBeenCalled();
        });
    });
});