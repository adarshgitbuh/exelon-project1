/**
 * Property-based test for server-side rendering completeness
 * **Feature: instagram-stories, Property 10: Server-side rendering completeness**
 * **Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5**
 */

import * as fc from 'fast-check';
import { MetadataService } from '@/services/metadata/MetadataService';
import { convertToNextMetadata, generateStructuredDataScript, createStructuredDataScript } from '@/utils/metadata';
import { StoryCollection } from '@/types/stories';

// Generators for property-based testing
// URL-safe ID generator - only alphanumeric characters and hyphens
const urlSafeIdArb = fc.string({ minLength: 1, maxLength: 20 }).filter(s =>
    /^[a-zA-Z0-9_-]+$/.test(s)
);

// Username generator - alphanumeric and underscores only
const usernameArb = fc.string({ minLength: 1, maxLength: 30 }).filter(s =>
    /^[a-zA-Z0-9_]+$/.test(s)
);

// Display name generator - printable characters excluding problematic ones
const displayNameArb = fc.string({ minLength: 1, maxLength: 50 }).filter(s =>
    s.trim().length > 0 && !/[<>"&]/.test(s)
);

const storyCreatorArb = fc.record({
    id: urlSafeIdArb,
    username: usernameArb,
    displayName: displayNameArb,
    avatarUrl: fc.webUrl(),
    isVerified: fc.boolean()
});

// Valid date generator that ensures no invalid dates
const validDateArb = fc.integer({ min: new Date('2020-01-01').getTime(), max: new Date('2024-12-31').getTime() })
    .map(timestamp => new Date(timestamp));

const storyItemArb = fc.record({
    id: urlSafeIdArb,
    type: fc.constantFrom('image', 'video'),
    contentUrl: fc.webUrl(),
    thumbnailUrl: fc.option(fc.webUrl(), { nil: undefined }),
    duration: fc.integer({ min: 1000, max: 30000 }),
    createdAt: validDateArb,
    metadata: fc.option(fc.record({
        caption: fc.option(fc.string({ maxLength: 200 }), { nil: undefined }),
        location: fc.option(fc.string({ maxLength: 100 }), { nil: undefined }),
        tags: fc.array(fc.string({ maxLength: 20 }), { maxLength: 10 }),
        mentions: fc.array(fc.string({ maxLength: 30 }), { maxLength: 5 })
    }), { nil: undefined })
});

const storyCollectionArb = fc.record({
    id: urlSafeIdArb,
    creator: storyCreatorArb,
    stories: fc.array(storyItemArb, { minLength: 1, maxLength: 10 }),
    createdAt: validDateArb,
    expiresAt: fc.integer({ min: new Date('2024-01-01').getTime(), max: new Date('2025-12-31').getTime() })
        .map(timestamp => new Date(timestamp))
});

describe('Server-Side Rendering Completeness Properties', () => {
    let metadataService: MetadataService;

    beforeEach(() => {
        metadataService = new MetadataService('https://test-stories.com', 'Test Stories App');
    });

    /**
     * Property 10: Server-side rendering completeness
     * For any story collection and story index, the metadata service should generate
     * complete metadata that includes all required SEO elements
     */
    it('should generate complete metadata for any story collection', () => {
        fc.assert(
            fc.property(
                storyCollectionArb,
                fc.integer({ min: 0, max: 9 }),
                (collection: StoryCollection, storyIndexInput: number) => {
                    // Ensure story index is within bounds
                    const storyIndex = storyIndexInput % collection.stories.length;

                    // Generate metadata for the story
                    const metadata = metadataService.generateStoryCollectionMetadata(collection, storyIndex);

                    // Verify all required metadata fields are present and non-empty
                    expect(metadata.title).toBeDefined();
                    expect(metadata.title.length).toBeGreaterThan(0);
                    expect(metadata.description).toBeDefined();
                    expect(metadata.description.length).toBeGreaterThan(0);
                    expect(metadata.canonical).toBeDefined();
                    expect(metadata.canonical!.length).toBeGreaterThan(0);

                    // Verify Open Graph metadata completeness (Requirement 4.2)
                    expect(metadata.openGraph.title).toBeDefined();
                    expect(metadata.openGraph.title.length).toBeGreaterThan(0);
                    expect(metadata.openGraph.description).toBeDefined();
                    expect(metadata.openGraph.description.length).toBeGreaterThan(0);
                    expect(metadata.openGraph.image).toBeDefined();
                    expect(metadata.openGraph.image.length).toBeGreaterThan(0);
                    expect(metadata.openGraph.url).toBeDefined();
                    expect(metadata.openGraph.url.length).toBeGreaterThan(0);
                    expect(metadata.openGraph.type).toMatch(/^(website|article)$/);
                    expect(metadata.openGraph.siteName).toBeDefined();
                    expect(metadata.openGraph.siteName.length).toBeGreaterThan(0);

                    // Verify Twitter metadata completeness
                    expect(metadata.twitter.card).toMatch(/^(summary|summary_large_image)$/);
                    expect(metadata.twitter.title).toBeDefined();
                    expect(metadata.twitter.title.length).toBeGreaterThan(0);
                    expect(metadata.twitter.description).toBeDefined();
                    expect(metadata.twitter.description.length).toBeGreaterThan(0);
                    expect(metadata.twitter.image).toBeDefined();
                    expect(metadata.twitter.image.length).toBeGreaterThan(0);

                    // Verify structured data completeness (Requirement 4.3)
                    expect(metadata.structuredData['@context']).toBe('https://schema.org');
                    expect(metadata.structuredData['@type']).toBeDefined();
                    expect(metadata.structuredData.name).toBeDefined();
                    expect(metadata.structuredData.name.length).toBeGreaterThan(0);
                    expect(metadata.structuredData.description).toBeDefined();
                    expect(metadata.structuredData.description.length).toBeGreaterThan(0);
                    expect(metadata.structuredData.image).toBeDefined();
                    expect(metadata.structuredData.image.length).toBeGreaterThan(0);
                    expect(metadata.structuredData.url).toBeDefined();
                    expect(metadata.structuredData.url.length).toBeGreaterThan(0);

                    // Verify creator information is included (Requirement 4.5)
                    expect(metadata.structuredData.author).toBeDefined();
                    expect(metadata.structuredData.author!['@type']).toBe('Person');
                    expect(metadata.structuredData.author!.name).toBe(collection.creator.displayName);

                    return true;
                }
            ),
            { numRuns: 100 }
        );
    });

    /**
     * Property: Next.js metadata conversion preserves all essential information
     * For any generated story metadata, converting to Next.js format should preserve
     * all essential SEO information without loss
     */
    it('should preserve all essential information when converting to Next.js metadata format', () => {
        fc.assert(
            fc.property(
                storyCollectionArb,
                fc.integer({ min: 0, max: 9 }),
                (collection: StoryCollection, storyIndexInput: number) => {
                    const storyIndex = storyIndexInput % collection.stories.length;

                    // Generate original metadata
                    const originalMetadata = metadataService.generateStoryCollectionMetadata(collection, storyIndex);

                    // Convert to Next.js format
                    const nextMetadata = convertToNextMetadata(originalMetadata);

                    // Verify essential information is preserved (Requirement 4.1, 4.4)
                    expect(nextMetadata.title).toBe(originalMetadata.title);
                    expect(nextMetadata.description).toBe(originalMetadata.description);

                    // Verify Open Graph preservation
                    expect(nextMetadata.openGraph?.title).toBe(originalMetadata.openGraph.title);
                    expect(nextMetadata.openGraph?.description).toBe(originalMetadata.openGraph.description);
                    expect(nextMetadata.openGraph?.url).toBe(originalMetadata.openGraph.url);
                    expect(nextMetadata.openGraph?.siteName).toBe(originalMetadata.openGraph.siteName);
                    expect(nextMetadata.openGraph?.images).toBeDefined();

                    // Handle images array properly
                    const images = Array.isArray(nextMetadata.openGraph?.images)
                        ? nextMetadata.openGraph.images
                        : [nextMetadata.openGraph?.images].filter(Boolean);

                    // Check if the first image is an object with url and alt properties
                    const firstImage = images[0];
                    if (typeof firstImage === 'object' && firstImage !== null && 'url' in firstImage) {
                        expect(firstImage.url).toBe(originalMetadata.openGraph.image);
                        if ('alt' in firstImage) {
                            expect(firstImage.alt).toBe(originalMetadata.openGraph.imageAlt);
                        }
                    } else if (typeof firstImage === 'string') {
                        expect(firstImage).toBe(originalMetadata.openGraph.image);
                    }

                    // Verify Twitter metadata preservation
                    expect(nextMetadata.twitter?.title).toBe(originalMetadata.twitter.title);
                    expect(nextMetadata.twitter?.description).toBe(originalMetadata.twitter.description);
                    expect(nextMetadata.twitter?.images).toBeDefined();

                    // Handle Twitter images array properly
                    const twitterImages = Array.isArray(nextMetadata.twitter?.images)
                        ? nextMetadata.twitter.images
                        : [nextMetadata.twitter?.images].filter(Boolean);
                    expect(twitterImages[0]).toBe(originalMetadata.twitter.image);

                    // Only check creator if it exists in the original metadata
                    if (originalMetadata.twitter.creator) {
                        expect(nextMetadata.twitter?.creator).toBe(originalMetadata.twitter.creator);
                    }

                    // Verify canonical URL preservation
                    expect(nextMetadata.alternates?.canonical).toBe(originalMetadata.canonical);

                    return true;
                }
            ),
            { numRuns: 100 }
        );
    });

    /**
     * Property: Structured data script generation produces valid JSON
     * For any story metadata, the structured data script should produce valid,
     * parseable JSON that contains all required schema.org properties
     */
    it('should generate valid structured data JSON for any story metadata', () => {
        fc.assert(
            fc.property(
                storyCollectionArb,
                fc.integer({ min: 0, max: 9 }),
                (collection: StoryCollection, storyIndexInput: number) => {
                    const storyIndex = storyIndexInput % collection.stories.length;

                    // Generate metadata
                    const metadata = metadataService.generateStoryCollectionMetadata(collection, storyIndex);

                    // Generate structured data script
                    const structuredDataScript = generateStructuredDataScript(metadata);

                    // Verify it's valid JSON
                    let parsedData: any;
                    expect(() => {
                        parsedData = JSON.parse(structuredDataScript);
                    }).not.toThrow();

                    // Verify required schema.org properties are present (Requirement 4.3)
                    expect(parsedData!['@context']).toBe('https://schema.org');
                    expect(parsedData!['@type']).toBeDefined();
                    expect(parsedData!.name).toBeDefined();
                    expect(parsedData!.description).toBeDefined();
                    expect(parsedData!.image).toBeDefined();
                    expect(parsedData!.url).toBeDefined();
                    expect(parsedData!.author).toBeDefined();
                    expect(parsedData!.author['@type']).toBe('Person');
                    expect(parsedData!.author.name).toBeDefined();

                    return true;
                }
            ),
            { numRuns: 100 }
        );
    });

    /**
     * Property: Script element creation for SSR produces proper HTML attributes
     * For any story metadata, creating a structured data script element should
     * produce proper HTML attributes for server-side rendering
     */
    it('should create proper script element attributes for server-side rendering', () => {
        fc.assert(
            fc.property(
                storyCollectionArb,
                fc.integer({ min: 0, max: 9 }),
                (collection: StoryCollection, storyIndexInput: number) => {
                    const storyIndex = storyIndexInput % collection.stories.length;

                    // Generate metadata
                    const metadata = metadataService.generateStoryCollectionMetadata(collection, storyIndex);

                    // Create script element props
                    const scriptProps = createStructuredDataScript(metadata);

                    // Verify proper script element structure (Requirement 4.1, 4.4)
                    expect(scriptProps.type).toBe('application/ld+json');
                    expect(scriptProps.dangerouslySetInnerHTML).toBeDefined();
                    expect(scriptProps.dangerouslySetInnerHTML.__html).toBeDefined();

                    // Verify the HTML content is valid JSON
                    let parsedData: any;
                    expect(() => {
                        parsedData = JSON.parse(scriptProps.dangerouslySetInnerHTML.__html);
                    }).not.toThrow();

                    // Verify it contains the same data as the original structured data
                    expect(parsedData!).toEqual(metadata.structuredData);

                    return true;
                }
            ),
            { numRuns: 100 }
        );
    });

    /**
     * Property: Collection overview metadata completeness
     * For any story collection, generating overview metadata should include
     * all required elements for collection-level SEO
     */
    it('should generate complete overview metadata for any story collection', () => {
        fc.assert(
            fc.property(
                storyCollectionArb,
                (collection: StoryCollection) => {
                    // Generate collection overview metadata
                    const metadata = metadataService.generateCollectionOverviewMetadata(collection);

                    // Verify all required fields are present
                    expect(metadata.title).toBeDefined();
                    expect(metadata.title.length).toBeGreaterThan(0);
                    expect(metadata.title).toContain(collection.creator.displayName);
                    expect(metadata.description).toBeDefined();
                    expect(metadata.description.length).toBeGreaterThan(0);
                    expect(metadata.canonical).toBeDefined();
                    expect(metadata.canonical!.includes(collection.id)).toBe(true);

                    // Verify Open Graph metadata
                    expect(metadata.openGraph.title).toBeDefined();
                    expect(metadata.openGraph.description).toBeDefined();
                    expect(metadata.openGraph.image).toBeDefined();
                    expect(metadata.openGraph.url).toBeDefined();
                    expect(metadata.openGraph.url.includes(collection.id)).toBe(true);

                    // Verify structured data for collection
                    expect(metadata.structuredData['@type']).toBe('Collection');
                    expect(metadata.structuredData.author?.name).toBe(collection.creator.displayName);

                    return true;
                }
            ),
            { numRuns: 100 }
        );
    });

    /**
     * Property: URL generation consistency
     * For any story collection and story, generated URLs should be consistent
     * across all metadata fields and follow proper URL structure
     */
    it('should generate consistent URLs across all metadata fields', () => {
        fc.assert(
            fc.property(
                storyCollectionArb,
                fc.integer({ min: 0, max: 9 }),
                (collection: StoryCollection, storyIndexInput: number) => {
                    const storyIndex = storyIndexInput % collection.stories.length;
                    const currentStory = collection.stories[storyIndex];

                    // Generate metadata
                    const metadata = metadataService.generateStoryCollectionMetadata(collection, storyIndex);

                    // Expected URL pattern
                    const expectedStoryUrl = `https://test-stories.com/stories/${collection.id}/${currentStory.id}`;

                    // Verify URL consistency across all fields (Requirement 4.2, 4.5)
                    expect(metadata.canonical).toBe(expectedStoryUrl);
                    expect(metadata.openGraph.url).toBe(expectedStoryUrl);
                    expect(metadata.structuredData.url).toBe(expectedStoryUrl);

                    // Verify URLs are properly formatted
                    expect(metadata.canonical).toMatch(/^https:\/\/[^\/]+\/stories\/[^\/]+\/[^\/]+$/);
                    expect(metadata.openGraph.url).toMatch(/^https:\/\/[^\/]+\/stories\/[^\/]+\/[^\/]+$/);
                    expect(metadata.structuredData.url).toMatch(/^https:\/\/[^\/]+\/stories\/[^\/]+\/[^\/]+$/);

                    return true;
                }
            ),
            { numRuns: 100 }
        );
    });
});