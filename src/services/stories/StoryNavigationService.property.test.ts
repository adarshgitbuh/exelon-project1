/**
 * **Feature: instagram-stories, Property 1: Navigation consistency**
 * **Validates: Requirements 1.1, 1.2, 1.5**
 * 
 * Property: For any story navigation state and navigation direction (left/right), 
 * performing navigation should result in the correct next/previous story being 
 * displayed and progress indicators updating accordingly
 */

import * as fc from 'fast-check';
import { StoryNavigationServiceImpl } from './StoryNavigationService';
import { StoryCollection, StoryCreator, StoryItem } from '../../types/stories';

// Generators for property-based testing
const storyCreatorArb = fc.record({
    id: fc.string({ minLength: 1, maxLength: 20 }),
    username: fc.string({ minLength: 1, maxLength: 15 }),
    displayName: fc.string({ minLength: 1, maxLength: 30 }),
    avatarUrl: fc.webUrl(),
    isVerified: fc.boolean()
});

const storyItemArb = fc.record({
    id: fc.string({ minLength: 1, maxLength: 20 }),
    type: fc.constantFrom('image', 'video'),
    contentUrl: fc.webUrl(),
    thumbnailUrl: fc.option(fc.webUrl(), { nil: undefined }),
    duration: fc.integer({ min: 1000, max: 30000 }), // 1-30 seconds
    createdAt: fc.date(),
    metadata: fc.option(fc.record({
        caption: fc.option(fc.string({ maxLength: 100 }), { nil: undefined }),
        location: fc.option(fc.string({ maxLength: 50 }), { nil: undefined }),
        tags: fc.array(fc.string({ maxLength: 20 }), { maxLength: 10 }),
        mentions: fc.array(fc.string({ maxLength: 15 }), { maxLength: 5 })
    }), { nil: undefined })
});

const storyCollectionArb = fc.record({
    id: fc.string({ minLength: 1, maxLength: 20 }),
    creator: storyCreatorArb,
    stories: fc.array(storyItemArb, { minLength: 1, maxLength: 10 }),
    createdAt: fc.date(),
    expiresAt: fc.date()
});

const collectionsArb = fc.array(storyCollectionArb, { minLength: 1, maxLength: 5 });

// Combined arbitrary for collections and valid positions
const collectionsWithPositionArb = collectionsArb.chain(collections => {
    const positionArb = fc.record({
        collectionIndex: fc.integer({ min: 0, max: collections.length - 1 }),
        storyIndex: fc.nat()
    }).filter(pos => {
        const collection = collections[pos.collectionIndex];
        return pos.storyIndex < collection.stories.length;
    });

    return fc.record({
        collections: fc.constant(collections),
        initialPos: positionArb
    });
});

describe('StoryNavigationService Property Tests', () => {
    describe('Property 1: Navigation consistency', () => {
        it('should maintain correct position after forward navigation', () => {
            fc.assert(
                fc.property(
                    collectionsWithPositionArb,
                    ({ collections, initialPos }) => {
                        const service = new StoryNavigationServiceImpl(collections);
                        service.setCurrentPosition(initialPos.collectionIndex, initialPos.storyIndex);

                        const beforePosition = service.getCurrentPosition();
                        const beforeProgress = service.calculateProgress();

                        const result = service.navigateNext();

                        if (result.shouldClose) {
                            // Should only close when at the very end
                            const lastCollectionIndex = collections.length - 1;
                            const lastCollection = collections[lastCollectionIndex];
                            const lastStoryIndex = lastCollection.stories.length - 1;

                            return beforePosition?.collectionIndex === lastCollectionIndex &&
                                beforePosition?.storyIndex === lastStoryIndex;
                        }

                        if (result.success && result.newPosition) {
                            const afterPosition = result.newPosition;
                            const afterProgress = service.calculateProgress();

                            // Progress should increase or stay the same (never decrease)
                            const progressIncreased = afterProgress >= beforeProgress;

                            // Position should be valid
                            const validCollection = afterPosition.collectionIndex >= 0 &&
                                afterPosition.collectionIndex < collections.length;
                            const collection = collections[afterPosition.collectionIndex];
                            const validStory = afterPosition.storyIndex >= 0 &&
                                afterPosition.storyIndex < collection.stories.length;

                            // Should match expected next position
                            let expectedNextPosition: { collectionIndex: number; storyIndex: number } | null = null;

                            if (beforePosition) {
                                const currentCollection = collections[beforePosition.collectionIndex];

                                if (beforePosition.storyIndex < currentCollection.stories.length - 1) {
                                    // Next story in same collection
                                    expectedNextPosition = {
                                        collectionIndex: beforePosition.collectionIndex,
                                        storyIndex: beforePosition.storyIndex + 1
                                    };
                                } else if (beforePosition.collectionIndex < collections.length - 1) {
                                    // First story of next collection
                                    expectedNextPosition = {
                                        collectionIndex: beforePosition.collectionIndex + 1,
                                        storyIndex: 0
                                    };
                                }
                            }

                            const correctPosition = expectedNextPosition ?
                                afterPosition.collectionIndex === expectedNextPosition.collectionIndex &&
                                afterPosition.storyIndex === expectedNextPosition.storyIndex : true;

                            return progressIncreased && validCollection && validStory && correctPosition;
                        }

                        return false;
                    }
                ),
                { numRuns: 100 }
            );
        });

        it('should maintain correct position after backward navigation', () => {
            fc.assert(
                fc.property(
                    collectionsWithPositionArb,
                    ({ collections, initialPos }) => {
                        const service = new StoryNavigationServiceImpl(collections);
                        service.setCurrentPosition(initialPos.collectionIndex, initialPos.storyIndex);

                        const beforePosition = service.getCurrentPosition();
                        const beforeProgress = service.calculateProgress();

                        const result = service.navigatePrevious();

                        if (result.success && result.newPosition) {
                            const afterPosition = result.newPosition;
                            const afterProgress = service.calculateProgress();

                            // Progress should decrease or stay the same (never increase)
                            const progressDecreased = afterProgress <= beforeProgress;

                            // Position should be valid
                            const validCollection = afterPosition.collectionIndex >= 0 &&
                                afterPosition.collectionIndex < collections.length;
                            const collection = collections[afterPosition.collectionIndex];
                            const validStory = afterPosition.storyIndex >= 0 &&
                                afterPosition.storyIndex < collection.stories.length;

                            // Should match expected previous position
                            let expectedPrevPosition: { collectionIndex: number; storyIndex: number } | null = null;

                            if (beforePosition) {
                                if (beforePosition.storyIndex > 0) {
                                    // Previous story in same collection
                                    expectedPrevPosition = {
                                        collectionIndex: beforePosition.collectionIndex,
                                        storyIndex: beforePosition.storyIndex - 1
                                    };
                                } else if (beforePosition.collectionIndex > 0) {
                                    // Last story of previous collection
                                    const prevCollection = collections[beforePosition.collectionIndex - 1];
                                    expectedPrevPosition = {
                                        collectionIndex: beforePosition.collectionIndex - 1,
                                        storyIndex: prevCollection.stories.length - 1
                                    };
                                } else {
                                    // At beginning - should stay at same position
                                    expectedPrevPosition = {
                                        collectionIndex: beforePosition.collectionIndex,
                                        storyIndex: beforePosition.storyIndex
                                    };
                                }
                            }

                            const correctPosition = expectedPrevPosition ?
                                afterPosition.collectionIndex === expectedPrevPosition.collectionIndex &&
                                afterPosition.storyIndex === expectedPrevPosition.storyIndex : true;

                            return progressDecreased && validCollection && validStory && correctPosition;
                        }

                        return false;
                    }
                ),
                { numRuns: 100 }
            );
        });

        it('should maintain progress consistency with navigation operations', () => {
            fc.assert(
                fc.property(
                    collectionsWithPositionArb,
                    fc.array(fc.constantFrom('next', 'previous'), { minLength: 1, maxLength: 10 }),
                    ({ collections, initialPos }, operations) => {
                        const service = new StoryNavigationServiceImpl(collections);
                        service.setCurrentPosition(initialPos.collectionIndex, initialPos.storyIndex);

                        let lastProgress = service.calculateProgress();
                        let allProgressValid = true;

                        for (const operation of operations) {
                            const result = operation === 'next' ?
                                service.navigateNext() :
                                service.navigatePrevious();

                            if (result.shouldClose) {
                                // If closed, we should have been at the end
                                break;
                            }

                            if (result.success) {
                                const currentProgress = service.calculateProgress();

                                // Progress should be between 0 and 100
                                if (currentProgress < 0 || currentProgress > 100) {
                                    allProgressValid = false;
                                    break;
                                }

                                // Progress should change appropriately with navigation
                                if (operation === 'next' && currentProgress < lastProgress) {
                                    // Forward navigation should not decrease progress (unless wrapping)
                                    allProgressValid = false;
                                    break;
                                }

                                lastProgress = currentProgress;
                            }
                        }

                        return allProgressValid;
                    }
                ),
                { numRuns: 100 }
            );
        });

        it('should maintain story ID consistency after navigation', () => {
            fc.assert(
                fc.property(
                    collectionsWithPositionArb,
                    ({ collections, initialPos }) => {
                        const service = new StoryNavigationServiceImpl(collections);
                        service.setCurrentPosition(initialPos.collectionIndex, initialPos.storyIndex);

                        const beforePosition = service.getCurrentPosition();

                        // Navigate forward then backward
                        const forwardResult = service.navigateNext();

                        if (forwardResult.shouldClose) {
                            return true; // At end, can't test round trip
                        }

                        const backwardResult = service.navigatePrevious();
                        const afterPosition = service.getCurrentPosition();

                        if (beforePosition && afterPosition &&
                            forwardResult.success && backwardResult.success) {

                            // Should return to original position if we were not at the beginning
                            if (beforePosition.collectionIndex > 0 || beforePosition.storyIndex > 0) {
                                return beforePosition.collectionId === afterPosition.collectionId &&
                                    beforePosition.storyId === afterPosition.storyId;
                            } else {
                                // At beginning, backward navigation should keep us at the same position
                                return beforePosition.collectionId === afterPosition.collectionId &&
                                    beforePosition.storyId === afterPosition.storyId;
                            }
                        }

                        return true;
                    }
                ),
                { numRuns: 100 }
            );
        });
    });

    describe('Property 2: Navigation boundary handling', () => {
        /**
         * **Feature: instagram-stories, Property 2: Navigation boundary handling**
         * **Validates: Requirements 1.3**
         * 
         * Property: For any story collection at the final story, navigating forward 
         * should close the story viewer and return to the main interface
         */
        it('should close viewer when navigating forward from the final story', () => {
            fc.assert(
                fc.property(
                    collectionsArb,
                    (collections) => {
                        const service = new StoryNavigationServiceImpl(collections);

                        // Navigate to the very last story
                        const lastCollectionIndex = collections.length - 1;
                        const lastCollection = collections[lastCollectionIndex];
                        const lastStoryIndex = lastCollection.stories.length - 1;

                        service.setCurrentPosition(lastCollectionIndex, lastStoryIndex);

                        // Verify we're at the end
                        const isAtEnd = service.isAtEnd();

                        // Navigate forward from the final story
                        const result = service.navigateNext();

                        // Should indicate that viewer should close
                        return isAtEnd && result.success && result.shouldClose === true;
                    }
                ),
                { numRuns: 100 }
            );
        });

        it('should not close viewer when navigating forward from non-final stories', () => {
            fc.assert(
                fc.property(
                    collectionsArb.filter(collections => {
                        // Ensure we have collections with multiple stories or multiple collections
                        return collections.length > 1 ||
                            (collections.length === 1 && collections[0].stories.length > 1);
                    }),
                    (collections) => {
                        const service = new StoryNavigationServiceImpl(collections);

                        // Test various non-final positions
                        const positions: Array<{ collectionIndex: number, storyIndex: number }> = [];

                        // Add first story of first collection
                        positions.push({ collectionIndex: 0, storyIndex: 0 });

                        // Add middle stories if they exist
                        for (let colIdx = 0; colIdx < collections.length; colIdx++) {
                            const collection = collections[colIdx];
                            for (let storyIdx = 0; storyIdx < collection.stories.length - 1; storyIdx++) {
                                if (colIdx !== collections.length - 1 || storyIdx !== collection.stories.length - 1) {
                                    positions.push({ collectionIndex: colIdx, storyIndex: storyIdx });
                                }
                            }
                        }

                        // Test that none of these positions cause closure
                        return positions.every(pos => {
                            service.setCurrentPosition(pos.collectionIndex, pos.storyIndex);
                            const isAtEnd = service.isAtEnd();
                            const result = service.navigateNext();

                            // Should not be at end and should not close
                            return !isAtEnd && result.success && !result.shouldClose;
                        });
                    }
                ),
                { numRuns: 100 }
            );
        });

        it('should handle boundary navigation with single story collections', () => {
            fc.assert(
                fc.property(
                    fc.array(
                        fc.record({
                            id: fc.string({ minLength: 1, maxLength: 20 }),
                            creator: storyCreatorArb,
                            stories: fc.array(storyItemArb, { minLength: 1, maxLength: 1 }), // Single story
                            createdAt: fc.date(),
                            expiresAt: fc.date()
                        }),
                        { minLength: 1, maxLength: 3 }
                    ),
                    (collections) => {
                        const service = new StoryNavigationServiceImpl(collections);

                        // Navigate through all single-story collections
                        service.setCurrentPosition(0, 0);

                        let navigationResults: boolean[] = [];

                        for (let i = 0; i < collections.length; i++) {
                            const currentPos = service.getCurrentPosition();
                            const isAtEnd = service.isAtEnd();
                            const result = service.navigateNext();

                            if (i === collections.length - 1) {
                                // Last collection - should close
                                navigationResults.push(isAtEnd && result.shouldClose === true);
                            } else {
                                // Not last collection - should advance to next collection
                                navigationResults.push(!isAtEnd && result.success && !result.shouldClose);
                            }
                        }

                        return navigationResults.every(result => result === true);
                    }
                ),
                { numRuns: 100 }
            );
        });

        it('should maintain consistent boundary detection', () => {
            fc.assert(
                fc.property(
                    collectionsArb,
                    (collections) => {
                        const service = new StoryNavigationServiceImpl(collections);

                        // Test isAtEnd() consistency with navigation behavior
                        const lastCollectionIndex = collections.length - 1;
                        const lastCollection = collections[lastCollectionIndex];
                        const lastStoryIndex = lastCollection.stories.length - 1;

                        service.setCurrentPosition(lastCollectionIndex, lastStoryIndex);

                        const isAtEndResult = service.isAtEnd();
                        const navigationResult = service.navigateNext();

                        // isAtEnd() should match navigation behavior
                        return isAtEndResult === (navigationResult.shouldClose === true);
                    }
                ),
                { numRuns: 100 }
            );
        });
    });
});