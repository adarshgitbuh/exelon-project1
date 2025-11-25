import { StoryNavigationServiceImpl } from './StoryNavigationService';
import { StoryCollection, StoryCreator, StoryItem } from '../../types/stories';

describe('StoryNavigationService', () => {
    let service: StoryNavigationServiceImpl;
    let mockCollections: StoryCollection[];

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

    beforeEach(() => {
        mockCollections = [
            createMockCollection('collection1', 3),
            createMockCollection('collection2', 2),
            createMockCollection('collection3', 1)
        ];
        service = new StoryNavigationServiceImpl(mockCollections);
    });

    describe('getCurrentPosition', () => {
        it('should return current position when valid', () => {
            const position = service.getCurrentPosition();
            expect(position).toEqual({
                collectionIndex: 0,
                storyIndex: 0,
                collectionId: 'collection1',
                storyId: 'collection1-story-0'
            });
        });

        it('should return null when no collections', () => {
            service.setCollections([]);
            expect(service.getCurrentPosition()).toBeNull();
        });
    });

    describe('navigateNext', () => {
        it('should move to next story in same collection', () => {
            const result = service.navigateNext();
            expect(result.success).toBe(true);
            expect(result.newPosition?.storyIndex).toBe(1);
            expect(result.newPosition?.collectionIndex).toBe(0);
        });

        it('should move to next collection when at end of current collection', () => {
            service.setCurrentPosition(0, 2); // Last story in first collection
            const result = service.navigateNext();
            expect(result.success).toBe(true);
            expect(result.newPosition?.collectionIndex).toBe(1);
            expect(result.newPosition?.storyIndex).toBe(0);
        });

        it('should indicate close when at end of all collections', () => {
            service.setCurrentPosition(2, 0); // Last collection, last story
            const result = service.navigateNext();
            expect(result.success).toBe(true);
            expect(result.shouldClose).toBe(true);
        });

        it('should handle empty collections', () => {
            service.setCollections([]);
            const result = service.navigateNext();
            expect(result.success).toBe(false);
            expect(result.error).toBe('No collections available');
        });
    });

    describe('navigatePrevious', () => {
        it('should move to previous story in same collection', () => {
            service.setCurrentPosition(0, 1);
            const result = service.navigatePrevious();
            expect(result.success).toBe(true);
            expect(result.newPosition?.storyIndex).toBe(0);
            expect(result.newPosition?.collectionIndex).toBe(0);
        });

        it('should move to previous collection when at start of current collection', () => {
            service.setCurrentPosition(1, 0); // First story in second collection
            const result = service.navigatePrevious();
            expect(result.success).toBe(true);
            expect(result.newPosition?.collectionIndex).toBe(0);
            expect(result.newPosition?.storyIndex).toBe(2); // Last story of previous collection
        });

        it('should stay at beginning when already at first story', () => {
            const result = service.navigatePrevious();
            expect(result.success).toBe(true);
            expect(result.newPosition?.collectionIndex).toBe(0);
            expect(result.newPosition?.storyIndex).toBe(0);
        });
    });

    describe('jumpToStory', () => {
        it('should jump to specified story', () => {
            const result = service.jumpToStory('collection2', 'collection2-story-1');
            expect(result.success).toBe(true);
            expect(result.newPosition?.collectionIndex).toBe(1);
            expect(result.newPosition?.storyIndex).toBe(1);
        });

        it('should fail when collection not found', () => {
            const result = service.jumpToStory('nonexistent', 'story1');
            expect(result.success).toBe(false);
            expect(result.error).toContain('Collection nonexistent not found');
        });

        it('should fail when story not found in collection', () => {
            const result = service.jumpToStory('collection1', 'nonexistent-story');
            expect(result.success).toBe(false);
            expect(result.error).toContain('Story nonexistent-story not found');
        });
    });

    describe('calculateProgress', () => {
        it('should calculate progress correctly', () => {
            // Total stories: 3 + 2 + 1 = 6
            // At position 0,0: completed = 0, progress = 0%
            expect(service.calculateProgress()).toBe(0);

            // Move to collection 1, story 1: completed = 3 + 1 = 4, progress = 67%
            service.setCurrentPosition(1, 1);
            expect(service.calculateProgress()).toBe(67);

            // Move to last story: completed = 3 + 2 + 0 = 5, progress = 83%
            service.setCurrentPosition(2, 0);
            expect(service.calculateProgress()).toBe(83);
        });

        it('should return 0 for empty collections', () => {
            service.setCollections([]);
            expect(service.calculateProgress()).toBe(0);
        });
    });

    describe('boundary checks', () => {
        it('should correctly identify beginning', () => {
            expect(service.isAtBeginning()).toBe(true);
            service.navigateNext();
            expect(service.isAtBeginning()).toBe(false);
        });

        it('should correctly identify end', () => {
            expect(service.isAtEnd()).toBe(false);
            service.setCurrentPosition(2, 0); // Last collection, last story
            expect(service.isAtEnd()).toBe(true);
        });

        it('should handle empty collections for boundary checks', () => {
            service.setCollections([]);
            expect(service.isAtEnd()).toBe(true);
        });
    });

    describe('setCollections', () => {
        it('should reset position when current position becomes invalid', () => {
            service.setCurrentPosition(1, 1);
            service.setCollections([createMockCollection('new', 1)]);
            const position = service.getCurrentPosition();
            expect(position?.collectionIndex).toBe(0);
            expect(position?.storyIndex).toBe(0);
        });
    });
});