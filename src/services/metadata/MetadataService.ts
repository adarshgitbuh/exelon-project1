import { StoryCollection, StoryItem, StoryCreator } from '@/types/stories';
import { StoryMetaTags, OpenGraphMetadata, TwitterMetadata, StructuredData } from '@/types/metadata';

export class MetadataService {
    private readonly baseUrl: string;
    private readonly siteName: string;

    constructor(baseUrl: string = process.env.NEXT_PUBLIC_BASE_URL || 'https://localhost:3000', siteName: string = 'Stories App') {
        this.baseUrl = baseUrl.replace(/\/$/, ''); // Remove trailing slash
        this.siteName = siteName;
    }

    /**
     * Generate complete metadata for a story collection
     */
    generateStoryCollectionMetadata(collection: StoryCollection, storyIndex: number = 0): StoryMetaTags {
        const currentStory = collection.stories[storyIndex];
        const creator = collection.creator;

        const title = this.generateTitle(creator, currentStory, collection);
        const description = this.generateDescription(creator, currentStory, collection);
        const imageUrl = this.getStoryImageUrl(currentStory);
        const storyUrl = `${this.baseUrl}/stories/${collection.id}/${currentStory.id}`;

        return {
            title,
            description,
            openGraph: this.generateOpenGraphMetadata(title, description, imageUrl, storyUrl),
            twitter: this.generateTwitterMetadata(title, description, imageUrl, creator),
            structuredData: this.generateStructuredData(title, description, imageUrl, storyUrl, creator, currentStory),
            canonical: storyUrl
        };
    }

    /**
     * Generate metadata for a story collection overview
     */
    generateCollectionOverviewMetadata(collection: StoryCollection): StoryMetaTags {
        const creator = collection.creator;
        const firstStory = collection.stories[0];

        const title = `${creator.displayName}'s Stories - ${this.siteName}`;
        const description = `View ${creator.displayName}'s latest stories. ${collection.stories.length} stories available.`;
        const imageUrl = this.getStoryImageUrl(firstStory);
        const collectionUrl = `${this.baseUrl}/stories/${collection.id}`;

        return {
            title,
            description,
            openGraph: this.generateOpenGraphMetadata(title, description, imageUrl, collectionUrl),
            twitter: this.generateTwitterMetadata(title, description, imageUrl, creator),
            structuredData: this.generateCollectionStructuredData(title, description, imageUrl, collectionUrl, creator, collection),
            canonical: collectionUrl
        };
    }

    private generateTitle(creator: StoryCreator, story: StoryItem, collection: StoryCollection): string {
        const storyNumber = collection.stories.findIndex(s => s.id === story.id) + 1;
        const totalStories = collection.stories.length;

        if (story.metadata?.caption) {
            return `${creator.displayName}: ${story.metadata.caption} (${storyNumber}/${totalStories}) - ${this.siteName}`;
        }

        return `${creator.displayName}'s Story ${storyNumber}/${totalStories} - ${this.siteName}`;
    }

    private generateDescription(creator: StoryCreator, story: StoryItem, collection: StoryCollection): string {
        const storyType = story.type === 'video' ? 'video' : 'photo';
        const baseDescription = `View ${creator.displayName}'s ${storyType} story`;

        if (story.metadata?.caption) {
            return `${baseDescription}: ${story.metadata.caption}`;
        }

        if (story.metadata?.location) {
            return `${baseDescription} from ${story.metadata.location}`;
        }

        return `${baseDescription} on ${this.siteName}`;
    }

    private getStoryImageUrl(story: StoryItem): string {
        // For videos, use thumbnail if available, otherwise use a default image
        if (story.type === 'video' && story.thumbnailUrl) {
            return story.thumbnailUrl;
        }

        // For images, use the content URL directly
        if (story.type === 'image') {
            return story.contentUrl;
        }

        // Fallback to a default image
        return `${this.baseUrl}/images/default-story-preview.jpg`;
    }

    private generateOpenGraphMetadata(title: string, description: string, imageUrl: string, url: string): OpenGraphMetadata {
        return {
            title,
            description,
            image: imageUrl,
            imageAlt: title,
            url,
            type: 'article',
            siteName: this.siteName
        };
    }

    private generateTwitterMetadata(title: string, description: string, imageUrl: string, creator: StoryCreator): TwitterMetadata {
        return {
            card: 'summary_large_image',
            title,
            description,
            image: imageUrl,
            imageAlt: title,
            creator: `@${creator.username}`
        };
    }

    private generateStructuredData(
        title: string,
        description: string,
        imageUrl: string,
        url: string,
        creator: StoryCreator,
        story: StoryItem
    ): StructuredData {
        return {
            '@context': 'https://schema.org',
            '@type': 'SocialMediaPosting',
            name: title,
            description,
            image: imageUrl,
            url,
            author: {
                '@type': 'Person',
                name: creator.displayName,
                url: `${this.baseUrl}/users/${creator.username}`
            },
            datePublished: story.createdAt.toISOString(),
            dateModified: story.createdAt.toISOString()
        };
    }

    private generateCollectionStructuredData(
        title: string,
        description: string,
        imageUrl: string,
        url: string,
        creator: StoryCreator,
        collection: StoryCollection
    ): StructuredData {
        return {
            '@context': 'https://schema.org',
            '@type': 'Collection',
            name: title,
            description,
            image: imageUrl,
            url,
            author: {
                '@type': 'Person',
                name: creator.displayName,
                url: `${this.baseUrl}/users/${creator.username}`
            },
            datePublished: collection.createdAt.toISOString(),
            dateModified: collection.createdAt.toISOString()
        };
    }

    /**
     * Generate dynamic page title based on story content
     */
    generateDynamicTitle(creator: StoryCreator, storyIndex?: number, totalStories?: number): string {
        if (storyIndex !== undefined && totalStories !== undefined) {
            return `${creator.displayName}'s Story ${storyIndex + 1}/${totalStories} - ${this.siteName}`;
        }
        return `${creator.displayName}'s Stories - ${this.siteName}`;
    }

    /**
     * Generate SEO-friendly description with fallbacks
     */
    generateSEODescription(creator: StoryCreator, story?: StoryItem): string {
        if (story?.metadata?.caption) {
            return `${creator.displayName} shared: ${story.metadata.caption}`;
        }

        if (story?.metadata?.location) {
            return `${creator.displayName} shared a ${story.type} from ${story.metadata.location}`;
        }

        return `View ${creator.displayName}'s latest stories on ${this.siteName}`;
    }
}

// Export singleton instance
export const metadataService = new MetadataService();