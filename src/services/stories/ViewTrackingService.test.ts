import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { ViewTrackingService } from './ViewTrackingService';
import * as fc from 'fast-check';

// Mock sessionStorage for testing
const mockSessionStorage = (() => {
    let store: Record<string, string> = {};

    return {
        getItem: (key: string) => store[key] || null,
        setItem: (key: string, value: string) => {
            store[key] = value;
        },
        removeItem: (key: string) => {
            delete store[key];
        },
        clear: () => {
            store = {};
        }
    };
})();

// Replace global sessionStorage with mock
Object.defineProperty(window, 'sessionStorage', {
    value: mockSessionStorage
});

describe('ViewTrackingService', () => {
    let service: ViewTrackingService;

    beforeEach(() => {
        mockSessionStorage.clear();
        service = new ViewTrackingService();
    });

    describe('recordView', () => {
        it('should record a new view for a story', () => {
            const storyId = 'story-1';
            const viewerId = 'user-1';
            const viewerUsername = 'testuser';
            const viewerAvatarUrl = 'https://example.com/avatar.jpg';

            service.recordView(storyId, viewerId, viewerUsername, viewerAvatarUrl);

            const viewers = service.getViewers(storyId);
            expect(viewers).toHaveLength(1);
            expect(viewers[0]).toMatchObject({
                storyId,
                viewerId,
                viewerUsername,
                viewerAvatarUrl
            });
            expect(viewers[0].viewedAt).toBeInstanceOf(Date);
            expect(viewers[0].sessionId).toBe(service.getSessionId());
        });

        it('should not record duplicate views from the same user', () => {
            const storyId = 'story-1';
            const viewerId = 'user-1';
            const viewerUsername = 'testuser';
            const viewerAvatarUrl = 'https://example.com/avatar.jpg';

            // Record the same view twice
            service.recordView(storyId, viewerId, viewerUsername, viewerAvatarUrl);
            service.recordView(storyId, viewerId, viewerUsername, viewerAvatarUrl);

            const viewers = service.getViewers(storyId);
            expect(viewers).toHaveLength(1);
        });

        it('should record separate views for different users on the same story', () => {
            const storyId = 'story-1';

            service.recordView(storyId, 'user-1', 'user1', 'avatar1.jpg');
            service.recordView(storyId, 'user-2', 'user2', 'avatar2.jpg');

            const viewers = service.getViewers(storyId);
            expect(viewers).toHaveLength(2);
            expect(viewers.map(v => v.viewerId)).toContain('user-1');
            expect(viewers.map(v => v.viewerId)).toContain('user-2');
        });
    });

    describe('getViewers', () => {
        it('should return empty array for story with no views', () => {
            const viewers = service.getViewers('nonexistent-story');
            expect(viewers).toEqual([]);
        });

        it('should return all viewers for a story', () => {
            const storyId = 'story-1';

            service.recordView(storyId, 'user-1', 'user1', 'avatar1.jpg');
            service.recordView(storyId, 'user-2', 'user2', 'avatar2.jpg');

            const viewers = service.getViewers(storyId);
            expect(viewers).toHaveLength(2);
        });
    });

    describe('getViewCount', () => {
        it('should return 0 for story with no views', () => {
            const count = service.getViewCount('nonexistent-story');
            expect(count).toBe(0);
        });

        it('should return correct count for story with views', () => {
            const storyId = 'story-1';

            service.recordView(storyId, 'user-1', 'user1', 'avatar1.jpg');
            service.recordView(storyId, 'user-2', 'user2', 'avatar2.jpg');

            const count = service.getViewCount(storyId);
            expect(count).toBe(2);
        });
    });

    describe('hasUserViewed', () => {
        it('should return false for user who has not viewed story', () => {
            const hasViewed = service.hasUserViewed('story-1', 'user-1');
            expect(hasViewed).toBe(false);
        });

        it('should return true for user who has viewed story', () => {
            const storyId = 'story-1';
            const viewerId = 'user-1';

            service.recordView(storyId, viewerId, 'user1', 'avatar1.jpg');

            const hasViewed = service.hasUserViewed(storyId, viewerId);
            expect(hasViewed).toBe(true);
        });
    });

    describe('clearSessionViews', () => {
        it('should clear all view data', () => {
            // Record some views
            service.recordView('story-1', 'user-1', 'user1', 'avatar1.jpg');
            service.recordView('story-2', 'user-2', 'user2', 'avatar2.jpg');

            // Verify views exist
            expect(service.getViewCount('story-1')).toBe(1);
            expect(service.getViewCount('story-2')).toBe(1);

            // Clear views
            service.clearSessionViews();

            // Verify views are cleared
            expect(service.getViewCount('story-1')).toBe(0);
            expect(service.getViewCount('story-2')).toBe(0);
        });
    });

    describe('session persistence', () => {
        it('should persist data across service instances', () => {
            const storyId = 'story-1';
            const viewerId = 'user-1';

            // Record view with first service instance
            service.recordView(storyId, viewerId, 'user1', 'avatar1.jpg');

            // Create new service instance (simulating page reload)
            const newService = new ViewTrackingService();

            // Verify data persists
            const viewers = newService.getViewers(storyId);
            expect(viewers).toHaveLength(1);
            expect(viewers[0].viewerId).toBe(viewerId);
        });
    });

    describe('error handling', () => {
        it('should handle sessionStorage errors gracefully', () => {
            // Mock sessionStorage to throw error
            const originalSetItem = mockSessionStorage.setItem;
            mockSessionStorage.setItem = jest.fn(() => {
                throw new Error('Storage error');
            });

            // Should not throw error
            expect(() => {
                service.recordView('story-1', 'user-1', 'user1', 'avatar1.jpg');
            }).not.toThrow();

            // Restore original method
            mockSessionStorage.setItem = originalSetItem;
        });

        it('should handle corrupted storage data gracefully', () => {
            // Set invalid JSON in storage
            mockSessionStorage.setItem('instagram_stories_view_tracking', 'invalid json');

            // Should not throw error and should return empty data
            const newService = new ViewTrackingService();
            const viewers = newService.getViewers('any-story');
            expect(viewers).toEqual([]);
        });
    });

    describe('Property-Based Tests', () => {
        // Helper function to generate safe identifiers that won't conflict with object properties
        const safeIdentifier = () => fc.string({ minLength: 1, maxLength: 20 })
            .filter(s => !['constructor', 'prototype', '__proto__', 'toString', 'valueOf'].includes(s))
            .map(s => `story_${s.replace(/[^a-zA-Z0-9]/g, '_')}`);

        /**
         * **Feature: instagram-stories, Property 6: View tracking persistence**
         * **Validates: Requirements 3.1, 3.3**
         * 
         * Property: For any story view event, the viewer information should be 
         * recorded in session storage and persist throughout the session
         */
        it('should persist view tracking data across service instances', () => {
            fc.assert(
                fc.property(
                    safeIdentifier(), // storyId
                    safeIdentifier(), // viewerId
                    fc.string({ minLength: 1, maxLength: 50 }), // viewerUsername
                    fc.constant('https://example.com/avatar.jpg'), // viewerAvatarUrl - use constant to avoid URL generation issues
                    (storyId, viewerId, viewerUsername, viewerAvatarUrl) => {
                        // Clear storage before each test
                        mockSessionStorage.clear();

                        // Create first service instance and record view
                        const service1 = new ViewTrackingService();
                        service1.recordView(storyId, viewerId, viewerUsername, viewerAvatarUrl);

                        // Verify view was recorded
                        const viewsFromService1 = service1.getViewers(storyId);
                        if (viewsFromService1.length !== 1 || viewsFromService1[0].viewerId !== viewerId) {
                            return false;
                        }

                        // Create second service instance (simulating page reload/new session)
                        const service2 = new ViewTrackingService();

                        // Verify view persists in new service instance
                        const viewsFromService2 = service2.getViewers(storyId);
                        if (viewsFromService2.length !== 1) {
                            return false;
                        }

                        const persistedView = viewsFromService2[0];
                        return (
                            persistedView.viewerId === viewerId &&
                            persistedView.viewerUsername === viewerUsername &&
                            persistedView.viewerAvatarUrl === viewerAvatarUrl &&
                            persistedView.storyId === storyId
                        );
                    }
                ),
                { numRuns: 100 }
            );
        });

        /**
         * **Feature: instagram-stories, Property 6: View tracking persistence**
         * **Validates: Requirements 3.1, 3.3**
         * 
         * Property: Session storage round-trip should preserve view data integrity
         */
        it('should maintain data integrity through session storage round-trip', () => {
            fc.assert(
                fc.property(
                    safeIdentifier(), // storyId
                    safeIdentifier(), // viewerId
                    fc.string({ minLength: 1, maxLength: 50 }), // viewerUsername
                    fc.constant('https://example.com/avatar.jpg'), // viewerAvatarUrl
                    (storyId, viewerId, viewerUsername, viewerAvatarUrl) => {
                        // Clear storage before each test
                        mockSessionStorage.clear();

                        // Create service and record view
                        const service = new ViewTrackingService();
                        service.recordView(storyId, viewerId, viewerUsername, viewerAvatarUrl);

                        // Get the recorded view
                        const originalViews = service.getViewers(storyId);
                        if (originalViews.length !== 1) {
                            return false;
                        }

                        const originalView = originalViews[0];
                        if (!originalView || typeof originalView !== 'object') {
                            return false;
                        }

                        // Create new service instance (forces reload from storage)
                        const newService = new ViewTrackingService();
                        const persistedViews = newService.getViewers(storyId);

                        if (persistedViews.length !== 1) {
                            return false;
                        }

                        const persistedView = persistedViews[0];
                        if (!persistedView || typeof persistedView !== 'object') {
                            return false;
                        }

                        // Verify all fields are preserved correctly
                        return (
                            persistedView.storyId === originalView.storyId &&
                            persistedView.viewerId === originalView.viewerId &&
                            persistedView.viewerUsername === originalView.viewerUsername &&
                            persistedView.viewerAvatarUrl === originalView.viewerAvatarUrl &&
                            persistedView.viewedAt instanceof Date &&
                            persistedView.sessionId === originalView.sessionId &&
                            Math.abs(persistedView.viewedAt.getTime() - originalView.viewedAt.getTime()) < 1000 // Allow 1 second difference for serialization
                        );
                    }
                ),
                { numRuns: 100 }
            );
        });

        /**
         * **Feature: instagram-stories, Property 8: Session storage round-trip consistency**
         * **Validates: Requirements 5.5**
         * 
         * Property: For any view tracking data, serializing to session storage then 
         * deserializing should produce equivalent data structures
         */
        it('should maintain data consistency through session storage round-trip', () => {
            fc.assert(
                fc.property(
                    fc.array(
                        fc.record({
                            storyId: safeIdentifier(),
                            viewerId: safeIdentifier(),
                            viewerUsername: fc.string({ minLength: 1, maxLength: 50 }),
                            viewerAvatarUrl: fc.constant('https://example.com/avatar.jpg')
                        }),
                        { minLength: 0, maxLength: 20 }
                    ), // Array of view records to create complex tracking data
                    (viewRecords) => {
                        // Clear storage before each test
                        mockSessionStorage.clear();
                        const service = new ViewTrackingService();

                        // Record all the views to create complex tracking data
                        for (const record of viewRecords) {
                            service.recordView(record.storyId, record.viewerId, record.viewerUsername, record.viewerAvatarUrl);
                        }

                        // Get the original tracking data
                        const originalAllViews = service.getAllViews();

                        // Create a new service instance to force round-trip through session storage
                        const newService = new ViewTrackingService();
                        const roundTripAllViews = newService.getAllViews();

                        // Verify that the structure is preserved
                        const originalStoryIds = Object.keys(originalAllViews).sort();
                        const roundTripStoryIds = Object.keys(roundTripAllViews).sort();

                        // Check that the same story IDs exist
                        if (originalStoryIds.length !== roundTripStoryIds.length) {
                            return false;
                        }

                        for (let i = 0; i < originalStoryIds.length; i++) {
                            if (originalStoryIds[i] !== roundTripStoryIds[i]) {
                                return false;
                            }
                        }

                        // For each story, verify that the views are preserved correctly
                        for (const storyId of originalStoryIds) {
                            const originalViews = originalAllViews[storyId];
                            const roundTripViews = roundTripAllViews[storyId];

                            if (!originalViews || !roundTripViews) {
                                return false;
                            }

                            if (originalViews.length !== roundTripViews.length) {
                                return false;
                            }

                            // Sort both arrays by viewerId for consistent comparison
                            const sortedOriginal = [...originalViews].sort((a, b) => a.viewerId.localeCompare(b.viewerId));
                            const sortedRoundTrip = [...roundTripViews].sort((a, b) => a.viewerId.localeCompare(b.viewerId));

                            // Verify each view is preserved correctly
                            for (let i = 0; i < sortedOriginal.length; i++) {
                                const original = sortedOriginal[i];
                                const roundTrip = sortedRoundTrip[i];

                                // Check all primitive fields
                                if (original.storyId !== roundTrip.storyId ||
                                    original.viewerId !== roundTrip.viewerId ||
                                    original.viewerUsername !== roundTrip.viewerUsername ||
                                    original.viewerAvatarUrl !== roundTrip.viewerAvatarUrl ||
                                    original.sessionId !== roundTrip.sessionId) {
                                    return false;
                                }

                                // Check that dates are preserved (allowing for small serialization differences)
                                if (!(original.viewedAt instanceof Date) || !(roundTrip.viewedAt instanceof Date)) {
                                    return false;
                                }

                                const timeDiff = Math.abs(original.viewedAt.getTime() - roundTrip.viewedAt.getTime());
                                if (timeDiff > 1000) { // Allow 1 second difference for serialization
                                    return false;
                                }
                            }
                        }

                        return true;
                    }
                ),
                { numRuns: 100 }
            );
        });

        /**
         * **Feature: instagram-stories, Property 7: View display accuracy**
         * **Validates: Requirements 3.2, 3.5**
         * 
         * Property: For any story with recorded views, the displayed viewer list should 
         * contain exactly the viewers who have viewed that specific story
         */
        it('should display exactly the viewers who have viewed a specific story', () => {
            fc.assert(
                fc.property(
                    safeIdentifier(), // targetStoryId - the story we're testing
                    fc.array(safeIdentifier(), { minLength: 1, maxLength: 10 }), // otherStoryIds - other stories to create noise
                    fc.array(
                        fc.record({
                            viewerId: safeIdentifier(),
                            viewerUsername: fc.string({ minLength: 1, maxLength: 50 }),
                            viewerAvatarUrl: fc.constant('https://example.com/avatar.jpg')
                        }),
                        { minLength: 1, maxLength: 15 }
                    ), // viewers for target story
                    fc.array(
                        fc.record({
                            storyId: safeIdentifier(),
                            viewerId: safeIdentifier(),
                            viewerUsername: fc.string({ minLength: 1, maxLength: 50 }),
                            viewerAvatarUrl: fc.constant('https://example.com/avatar.jpg')
                        }),
                        { minLength: 0, maxLength: 20 }
                    ), // noise views for other stories
                    (targetStoryId, otherStoryIds, targetViewers, noiseViews) => {
                        // Clear storage before each test
                        mockSessionStorage.clear();
                        const service = new ViewTrackingService();

                        // Ensure target story ID doesn't conflict with other story IDs
                        const filteredOtherStoryIds = otherStoryIds.filter(id => id !== targetStoryId);

                        // Record views for the target story
                        const expectedViewerIds = new Set<string>();
                        for (const viewer of targetViewers) {
                            service.recordView(targetStoryId, viewer.viewerId, viewer.viewerUsername, viewer.viewerAvatarUrl);
                            expectedViewerIds.add(viewer.viewerId);
                        }

                        // Record noise views for other stories to ensure isolation
                        for (const noiseView of noiseViews) {
                            // Make sure noise views don't use the target story ID
                            const noiseStoryId = filteredOtherStoryIds.length > 0
                                ? filteredOtherStoryIds[Math.floor(Math.random() * filteredOtherStoryIds.length)]
                                : `noise_${noiseView.storyId}`;

                            if (noiseStoryId !== targetStoryId) {
                                service.recordView(noiseStoryId, noiseView.viewerId, noiseView.viewerUsername, noiseView.viewerAvatarUrl);
                            }
                        }

                        // Get viewers for the target story
                        const displayedViewers = service.getViewers(targetStoryId);

                        // Verify that displayed viewers contain exactly the expected viewers
                        const displayedViewerIds = new Set(displayedViewers.map(v => v.viewerId));

                        // Check that all expected viewers are displayed
                        for (const expectedViewerId of expectedViewerIds) {
                            if (!displayedViewerIds.has(expectedViewerId)) {
                                return false;
                            }
                        }

                        // Check that no unexpected viewers are displayed
                        for (const displayedViewerId of displayedViewerIds) {
                            if (!expectedViewerIds.has(displayedViewerId)) {
                                return false;
                            }
                        }

                        // Verify the count matches
                        if (displayedViewers.length !== expectedViewerIds.size) {
                            return false;
                        }

                        // Verify each displayed viewer has correct story ID
                        for (const viewer of displayedViewers) {
                            if (viewer.storyId !== targetStoryId) {
                                return false;
                            }
                        }

                        return true;
                    }
                ),
                { numRuns: 100 }
            );
        });
    });
});