import { Metadata } from 'next';
import { StoryMetaTags } from '@/types/metadata';

/**
 * Convert StoryMetaTags to Next.js Metadata format
 */
export function convertToNextMetadata(storyMetaTags: StoryMetaTags): Metadata {
    return {
        title: storyMetaTags.title,
        description: storyMetaTags.description,
        openGraph: {
            title: storyMetaTags.openGraph.title,
            description: storyMetaTags.openGraph.description,
            images: [
                {
                    url: storyMetaTags.openGraph.image,
                    alt: storyMetaTags.openGraph.imageAlt,
                }
            ],
            url: storyMetaTags.openGraph.url,
            type: storyMetaTags.openGraph.type,
            siteName: storyMetaTags.openGraph.siteName,
        },
        twitter: {
            card: storyMetaTags.twitter.card,
            title: storyMetaTags.twitter.title,
            description: storyMetaTags.twitter.description,
            images: [storyMetaTags.twitter.image],
            creator: storyMetaTags.twitter.creator,
        },
        alternates: storyMetaTags.canonical ? {
            canonical: storyMetaTags.canonical
        } : undefined,
    };
}

/**
 * Generate structured data script tag content
 */
export function generateStructuredDataScript(storyMetaTags: StoryMetaTags): string {
    return JSON.stringify(storyMetaTags.structuredData, null, 2);
}

/**
 * Create a structured data script element for server-side rendering
 */
export function createStructuredDataScript(storyMetaTags: StoryMetaTags) {
    return {
        type: 'application/ld+json',
        dangerouslySetInnerHTML: {
            __html: generateStructuredDataScript(storyMetaTags)
        }
    };
}

/**
 * Generate robots meta tag based on story visibility
 */
export function generateRobotsMetadata(isPublic: boolean = true): Metadata['robots'] {
    if (!isPublic) {
        return {
            index: false,
            follow: false,
            noarchive: true,
            nosnippet: true,
        };
    }

    return {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
        },
    };
}

/**
 * Generate viewport metadata for responsive design
 */
export function generateViewportMetadata(): string {
    return 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover';
}