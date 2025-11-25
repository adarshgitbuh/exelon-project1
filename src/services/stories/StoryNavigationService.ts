import { StoryCollection, StoryNavigationState, LoadingState } from '../../types/stories';

export interface StoryPosition {
    collectionIndex: number;
    storyIndex: number;
    collectionId: string;
    storyId: string;
}

export interface NavigationResult {
    success: boolean;
    newPosition?: StoryPosition;
    shouldClose?: boolean;
    error?: string;
}

export interface StoryNavigationService {
    navigateNext(): NavigationResult;
    navigatePrevious(): NavigationResult;
    jumpToStory(collectionId: string, storyId: string): NavigationResult;
    getCurrentPosition(): StoryPosition | null;
    calculateProgress(): number;
    setCollections(collections: StoryCollection[]): void;
    setCurrentPosition(collectionIndex: number, storyIndex: number): void;
    isAtBeginning(): boolean;
    isAtEnd(): boolean;
}

export class StoryNavigationServiceImpl implements StoryNavigationService {
    private collections: StoryCollection[] = [];
    private currentCollectionIndex: number = 0;
    private currentStoryIndex: number = 0;

    constructor(collections: StoryCollection[] = []) {
        this.collections = collections;
    }

    setCollections(collections: StoryCollection[]): void {
        this.collections = collections;
        // Reset position if current position is invalid
        if (this.currentCollectionIndex >= collections.length) {
            this.currentCollectionIndex = 0;
            this.currentStoryIndex = 0;
        }
        if (collections.length > 0 && this.currentStoryIndex >= collections[this.currentCollectionIndex]?.stories.length) {
            this.currentStoryIndex = 0;
        }
    }

    setCurrentPosition(collectionIndex: number, storyIndex: number): void {
        if (collectionIndex >= 0 && collectionIndex < this.collections.length) {
            const collection = this.collections[collectionIndex];
            if (storyIndex >= 0 && storyIndex < collection.stories.length) {
                this.currentCollectionIndex = collectionIndex;
                this.currentStoryIndex = storyIndex;
            }
        }
    }

    getCurrentPosition(): StoryPosition | null {
        if (this.collections.length === 0 ||
            this.currentCollectionIndex >= this.collections.length) {
            return null;
        }

        const currentCollection = this.collections[this.currentCollectionIndex];
        if (this.currentStoryIndex >= currentCollection.stories.length) {
            return null;
        }

        const currentStory = currentCollection.stories[this.currentStoryIndex];

        return {
            collectionIndex: this.currentCollectionIndex,
            storyIndex: this.currentStoryIndex,
            collectionId: currentCollection.id,
            storyId: currentStory.id
        };
    }

    navigateNext(): NavigationResult {
        if (this.collections.length === 0) {
            return { success: false, error: 'No collections available' };
        }

        const currentCollection = this.collections[this.currentCollectionIndex];

        // Check if we can move to next story in current collection
        if (this.currentStoryIndex < currentCollection.stories.length - 1) {
            this.currentStoryIndex++;
            return {
                success: true,
                newPosition: this.getCurrentPosition()!
            };
        }

        // Check if we can move to next collection
        if (this.currentCollectionIndex < this.collections.length - 1) {
            this.currentCollectionIndex++;
            this.currentStoryIndex = 0;
            return {
                success: true,
                newPosition: this.getCurrentPosition()!
            };
        }

        // We're at the end - should close the viewer
        return {
            success: true,
            shouldClose: true
        };
    }

    navigatePrevious(): NavigationResult {
        if (this.collections.length === 0) {
            return { success: false, error: 'No collections available' };
        }

        // Check if we can move to previous story in current collection
        if (this.currentStoryIndex > 0) {
            this.currentStoryIndex--;
            return {
                success: true,
                newPosition: this.getCurrentPosition()!
            };
        }

        // Check if we can move to previous collection
        if (this.currentCollectionIndex > 0) {
            this.currentCollectionIndex--;
            const previousCollection = this.collections[this.currentCollectionIndex];
            this.currentStoryIndex = previousCollection.stories.length - 1;
            return {
                success: true,
                newPosition: this.getCurrentPosition()!
            };
        }

        // We're at the beginning - stay at first story
        return {
            success: true,
            newPosition: this.getCurrentPosition()!
        };
    }

    jumpToStory(collectionId: string, storyId: string): NavigationResult {
        for (let collectionIndex = 0; collectionIndex < this.collections.length; collectionIndex++) {
            const collection = this.collections[collectionIndex];
            if (collection.id === collectionId) {
                for (let storyIndex = 0; storyIndex < collection.stories.length; storyIndex++) {
                    const story = collection.stories[storyIndex];
                    if (story.id === storyId) {
                        this.currentCollectionIndex = collectionIndex;
                        this.currentStoryIndex = storyIndex;
                        return {
                            success: true,
                            newPosition: this.getCurrentPosition()!
                        };
                    }
                }
                return { success: false, error: `Story ${storyId} not found in collection ${collectionId}` };
            }
        }
        return { success: false, error: `Collection ${collectionId} not found` };
    }

    calculateProgress(): number {
        if (this.collections.length === 0) {
            return 0;
        }

        let totalStories = 0;
        let completedStories = 0;

        // Count total stories across all collections
        for (const collection of this.collections) {
            totalStories += collection.stories.length;
        }

        // Count completed stories (all stories in previous collections + current story index)
        for (let i = 0; i < this.currentCollectionIndex; i++) {
            completedStories += this.collections[i].stories.length;
        }
        completedStories += this.currentStoryIndex;

        return totalStories > 0 ? Math.round((completedStories / totalStories) * 100) : 0;
    }

    isAtBeginning(): boolean {
        return this.currentCollectionIndex === 0 && this.currentStoryIndex === 0;
    }

    isAtEnd(): boolean {
        if (this.collections.length === 0) {
            return true;
        }

        const lastCollectionIndex = this.collections.length - 1;
        const lastCollection = this.collections[lastCollectionIndex];
        const lastStoryIndex = lastCollection.stories.length - 1;

        return this.currentCollectionIndex === lastCollectionIndex &&
            this.currentStoryIndex === lastStoryIndex;
    }
}

// Create a singleton instance for use throughout the app
export const storyNavigationService = new StoryNavigationServiceImpl();