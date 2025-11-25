import { ContentLoaderServiceImpl } from './ContentLoaderService';
import { StoryItem } from '@/types/stories';

// Mock DOM APIs for testing
global.Image = class {
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    onprogress: ((event: any) => void) | null = null;
    src: string = '';

    constructor() {
        // Simulate successful image load after a short delay
        setTimeout(() => {
            if (this.onload) {
                this.onload();
            }
        }, 10);
    }
} as any;

global.document = {
    createElement: (tagName: string) => {
        if (tagName === 'video') {
            const mockVideo = {
                oncanplaythrough: null as (() => void) | null,
                onerror: null as (() => void) | null,
                onprogress: null as (() => void) | null,
                preload: '',
                src: '',
                buffered: { length: 0, end: () => 0 },
                duration: 0,
                load: function () {
                    // Simulate successful video load
                    setTimeout(() => {
                        if (mockVideo.oncanplaythrough) {
                            mockVideo.oncanplaythrough();
                        }
                    }, 10);
                }
            };
            return mockVideo;
        }
        return {};
    }
} as any;

describe('ContentLoaderService', () => {
    let service: ContentLoaderServiceImpl;

    beforeEach(() => {
        service = new ContentLoaderServiceImpl();
    });

    afterEach(() => {
        service.clearCache();
    });

    describe('Basic functionality', () => {
        test('should initialize with empty cache', () => {
            expect(service.getCacheSize()).toBe(0);
        });

        test('should clear cache', () => {
            service.clearCache();
            expect(service.getCacheSize()).toBe(0);
        });

        test('should return null for non-existent content', () => {
            const content = service.getLoadedContent('non-existent');
            expect(content).toBeNull();
        });
    });

    describe('Content loading', () => {
        test('should load image content successfully', async () => {
            const content = await service.loadStoryContent('story1');

            expect(content).toBeDefined();
            expect(content.storyId).toBe('story1');
            expect(content.type).toBe('image');
            expect(content.isLoaded).toBe(true);
            expect(content.loadProgress).toBe(100);
            expect(content.error).toBeUndefined();
        });

        test('should load video content successfully', async () => {
            const content = await service.loadStoryContent('story2');

            expect(content).toBeDefined();
            expect(content.storyId).toBe('story2');
            expect(content.type).toBe('video');
            expect(content.isLoaded).toBe(true);
            expect(content.loadProgress).toBe(100);
            expect(content.error).toBeUndefined();
        });

        test('should cache loaded content', async () => {
            await service.loadStoryContent('story1');
            expect(service.getCacheSize()).toBe(1);

            const cachedContent = service.getLoadedContent('story1');
            expect(cachedContent).not.toBeNull();
            expect(cachedContent?.isLoaded).toBe(true);
        });

        test('should return cached content on subsequent loads', async () => {
            const content1 = await service.loadStoryContent('story1');
            const content2 = await service.loadStoryContent('story1');

            expect(content1).toBe(content2);
        });

        test('should handle non-existent story', async () => {
            await expect(service.loadStoryContent('non-existent')).rejects.toThrow('Story with ID non-existent not found');
        });
    });

    describe('Preloading', () => {
        test('should preload empty array', async () => {
            const progress = await service.preloadContent([]);

            expect(progress.totalItems).toBe(0);
            expect(progress.loadedItems).toBe(0);
            expect(progress.failedItems).toBe(0);
            expect(progress.progress).toBe(0);
        });

        test('should preload multiple stories', async () => {
            const stories: StoryItem[] = [
                {
                    id: 'story1',
                    type: 'image',
                    contentUrl: '/test1.jpg',
                    duration: 5000,
                    createdAt: new Date()
                },
                {
                    id: 'story2',
                    type: 'video',
                    contentUrl: '/test2.mp4',
                    duration: 10000,
                    createdAt: new Date()
                }
            ];

            const progress = await service.preloadContent(stories);

            expect(progress.totalItems).toBe(2);
            expect(progress.loadedItems).toBe(2);
            expect(progress.failedItems).toBe(0);
            expect(progress.progress).toBe(100);
        });
    });

    describe('Error handling', () => {
        test('should handle load errors', () => {
            const error = new Error('Test error');
            service.handleLoadError('story1', error);

            // Error handling should not throw
            expect(() => service.handleLoadError('story1', error)).not.toThrow();
        });

        test('should update content with error state', async () => {
            // First load the content
            await service.loadStoryContent('story1');

            // Then simulate an error
            const error = new Error('Test error');
            service.handleLoadError('story1', error);

            const content = service.getLoadedContent('story1');
            expect(content).toBeNull(); // Should not return content with errors
        });
    });

    describe('Cache management', () => {
        test('should enforce cache size limits', async () => {
            // Load multiple stories to test cache management
            const promises = [];
            for (let i = 1; i <= 5; i++) {
                promises.push(service.loadStoryContent(`story${i}`));
            }

            await Promise.allSettled(promises);

            // Cache size should be managed
            expect(service.getCacheSize()).toBeGreaterThan(0);
            expect(service.getCacheSize()).toBeLessThanOrEqual(50); // Max cache size
        });
    });
});