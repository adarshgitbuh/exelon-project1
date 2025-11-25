/**
 * Property-based tests for story schema validation
 * **Feature: instagram-stories, Property 9: Story schema validation**
 * **Validates: Requirements 5.1, 5.2**
 */

import * as fc from 'fast-check';
import {
    isStoryCreator,
    isStoryItem,
    isStoryCollection,
    isStoryMetadata,
    validateStoryCreator,
    validateStoryItem,
    validateStoryCollection,
    ValidationError,
    SchemaValidationError
} from '../utils/validation';
import {
    StoryCreator,
    StoryItem,
    StoryCollection,
    StoryMetadata
} from '../types/stories';

// Generators for valid story data
const validStoryCreatorArb = fc.record({
    id: fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
    username: fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
    displayName: fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
    avatarUrl: fc.webUrl(),
    isVerified: fc.boolean()
});

const validStoryMetadataArb = fc.record({
    caption: fc.option(fc.string(), { nil: undefined }),
    location: fc.option(fc.string(), { nil: undefined }),
    tags: fc.array(fc.string()),
    mentions: fc.array(fc.string())
});

const validStoryItemArb = fc.record({
    id: fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
    type: fc.constantFrom('image', 'video'),
    contentUrl: fc.webUrl(),
    thumbnailUrl: fc.option(fc.webUrl(), { nil: undefined }),
    duration: fc.integer({ min: 1, max: 300000 }), // 1ms to 5 minutes
    createdAt: fc.date().filter(d => !isNaN(d.getTime())),
    metadata: fc.option(validStoryMetadataArb, { nil: undefined })
});

const validStoryCollectionArb = fc.record({
    id: fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
    creator: validStoryCreatorArb,
    stories: fc.array(validStoryItemArb, { minLength: 1 }),
    createdAt: fc.date().filter(d => !isNaN(d.getTime())),
    expiresAt: fc.date().filter(d => !isNaN(d.getTime()))
}).filter(collection => collection.expiresAt > collection.createdAt);

// Generators for invalid data
const invalidStringArb = fc.oneof(
    fc.constant(null),
    fc.constant(undefined),
    fc.constant(''),
    fc.integer(),
    fc.boolean(),
    fc.object()
);

const invalidNumberArb = fc.oneof(
    fc.constant(null),
    fc.constant(undefined),
    fc.string(),
    fc.boolean(),
    fc.object(),
    fc.constant(NaN),
    fc.constant(-1)
);

const invalidDateArb = fc.oneof(
    fc.constant(null),
    fc.constant(undefined),
    fc.string(),
    fc.integer(),
    fc.boolean(),
    fc.object(),
    fc.constant(new Date('invalid'))
);

describe('Story Schema Validation Properties', () => {
    describe('Property 9: Story schema validation', () => {
        it('should validate all valid StoryCreator objects', () => {
            fc.assert(
                fc.property(validStoryCreatorArb, (creator: StoryCreator) => {
                    // Valid story creators should pass type guard validation
                    expect(isStoryCreator(creator)).toBe(true);

                    // Valid story creators should pass comprehensive validation
                    expect(() => validateStoryCreator(creator)).not.toThrow();

                    // Validation should return the same object
                    const validated = validateStoryCreator(creator);
                    expect(validated).toEqual(creator);
                }),
                { numRuns: 100 }
            );
        });

        it('should reject StoryCreator objects with invalid id field', () => {
            fc.assert(
                fc.property(
                    validStoryCreatorArb,
                    invalidStringArb,
                    (validCreator: StoryCreator, invalidId: unknown) => {
                        const invalidCreator = { ...validCreator, id: invalidId };

                        // Should fail type guard validation
                        expect(isStoryCreator(invalidCreator)).toBe(false);

                        // Should throw validation error
                        expect(() => validateStoryCreator(invalidCreator)).toThrow(SchemaValidationError);
                    }
                ),
                { numRuns: 100 }
            );
        });

        it('should validate all valid StoryItem objects', () => {
            fc.assert(
                fc.property(validStoryItemArb, (item: StoryItem) => {
                    // Valid story items should pass type guard validation
                    expect(isStoryItem(item)).toBe(true);

                    // Valid story items should pass comprehensive validation
                    expect(() => validateStoryItem(item)).not.toThrow();

                    // Validation should return the same object
                    const validated = validateStoryItem(item);
                    expect(validated).toEqual(item);
                }),
                { numRuns: 100 }
            );
        });

        it('should reject StoryItem objects with invalid type field', () => {
            fc.assert(
                fc.property(
                    validStoryItemArb,
                    fc.string().filter(s => s !== 'image' && s !== 'video'),
                    (validItem: StoryItem, invalidType: string) => {
                        const invalidItem = { ...validItem, type: invalidType as any };

                        // Should fail type guard validation
                        expect(isStoryItem(invalidItem)).toBe(false);

                        // Should throw validation error
                        expect(() => validateStoryItem(invalidItem)).toThrow(SchemaValidationError);
                    }
                ),
                { numRuns: 100 }
            );
        });

        it('should reject StoryItem objects with invalid duration field', () => {
            fc.assert(
                fc.property(
                    validStoryItemArb,
                    invalidNumberArb,
                    (validItem: StoryItem, invalidDuration: unknown) => {
                        const invalidItem = { ...validItem, duration: invalidDuration };

                        // Should fail type guard validation
                        expect(isStoryItem(invalidItem)).toBe(false);

                        // Should throw validation error
                        expect(() => validateStoryItem(invalidItem)).toThrow(SchemaValidationError);
                    }
                ),
                { numRuns: 100 }
            );
        });

        it('should validate all valid StoryCollection objects', () => {
            fc.assert(
                fc.property(validStoryCollectionArb, (collection: StoryCollection) => {
                    // Valid story collections should pass type guard validation
                    expect(isStoryCollection(collection)).toBe(true);

                    // Valid story collections should pass comprehensive validation
                    expect(() => validateStoryCollection(collection)).not.toThrow();

                    // Validation should return the same object
                    const validated = validateStoryCollection(collection);
                    expect(validated).toEqual(collection);
                }),
                { numRuns: 100 }
            );
        });

        it('should reject StoryCollection objects with empty stories array', () => {
            fc.assert(
                fc.property(validStoryCollectionArb, (validCollection: StoryCollection) => {
                    const invalidCollection = { ...validCollection, stories: [] };

                    // Should fail type guard validation
                    expect(isStoryCollection(invalidCollection)).toBe(false);

                    // Should throw validation error
                    expect(() => validateStoryCollection(invalidCollection)).toThrow(SchemaValidationError);
                }),
                { numRuns: 100 }
            );
        });

        it('should reject StoryCollection objects with invalid date relationships', () => {
            fc.assert(
                fc.property(validStoryCollectionArb, (validCollection: StoryCollection) => {
                    // Create collection where expiresAt is before createdAt
                    const invalidCollection = {
                        ...validCollection,
                        createdAt: new Date('2024-01-02'),
                        expiresAt: new Date('2024-01-01')
                    };

                    // Should fail type guard validation
                    expect(isStoryCollection(invalidCollection)).toBe(false);

                    // Should throw validation error
                    expect(() => validateStoryCollection(invalidCollection)).toThrow(SchemaValidationError);
                }),
                { numRuns: 100 }
            );
        });

        it('should validate StoryMetadata with optional fields', () => {
            fc.assert(
                fc.property(validStoryMetadataArb, (metadata: StoryMetadata) => {
                    // Valid story metadata should pass type guard validation
                    expect(isStoryMetadata(metadata)).toBe(true);
                }),
                { numRuns: 100 }
            );
        });

        it('should reject StoryMetadata with invalid tags array', () => {
            fc.assert(
                fc.property(
                    validStoryMetadataArb,
                    fc.array(fc.oneof(fc.integer(), fc.boolean(), fc.object()), { minLength: 1 }),
                    (validMetadata: StoryMetadata, invalidTags: unknown[]) => {
                        const invalidMetadata = { ...validMetadata, tags: invalidTags };

                        // Should fail type guard validation
                        expect(isStoryMetadata(invalidMetadata)).toBe(false);
                    }
                ),
                { numRuns: 100 }
            );
        });

        it('should maintain type safety through TypeScript interfaces', () => {
            fc.assert(
                fc.property(validStoryCollectionArb, (collection: StoryCollection) => {
                    // TypeScript compilation ensures type safety
                    // This property verifies that valid objects conform to interfaces

                    // Check that all required fields exist and have correct types
                    expect(typeof collection.id).toBe('string');
                    expect(collection.id.length).toBeGreaterThan(0);

                    expect(typeof collection.creator).toBe('object');
                    expect(typeof collection.creator.id).toBe('string');
                    expect(typeof collection.creator.username).toBe('string');
                    expect(typeof collection.creator.displayName).toBe('string');
                    expect(typeof collection.creator.avatarUrl).toBe('string');
                    expect(typeof collection.creator.isVerified).toBe('boolean');

                    expect(Array.isArray(collection.stories)).toBe(true);
                    expect(collection.stories.length).toBeGreaterThan(0);

                    collection.stories.forEach(story => {
                        expect(typeof story.id).toBe('string');
                        expect(['image', 'video']).toContain(story.type);
                        expect(typeof story.contentUrl).toBe('string');
                        expect(typeof story.duration).toBe('number');
                        expect(story.duration).toBeGreaterThan(0);
                        expect(story.createdAt).toBeInstanceOf(Date);
                    });

                    expect(collection.createdAt).toBeInstanceOf(Date);
                    expect(collection.expiresAt).toBeInstanceOf(Date);
                    expect(collection.expiresAt.getTime()).toBeGreaterThan(collection.createdAt.getTime());
                }),
                { numRuns: 100 }
            );
        });

        it('should enforce schema consistency for serialization compatibility', () => {
            fc.assert(
                fc.property(validStoryCollectionArb, (collection: StoryCollection) => {
                    // Test that valid objects can be serialized and maintain structure
                    // This ensures schema consistency for session storage compatibility

                    const serialized = JSON.stringify(collection);
                    expect(serialized).toBeDefined();
                    expect(serialized.length).toBeGreaterThan(0);

                    // Parse back and verify structure is maintained
                    const parsed = JSON.parse(serialized);
                    expect(parsed.id).toBe(collection.id);
                    expect(parsed.creator.id).toBe(collection.creator.id);
                    expect(parsed.stories.length).toBe(collection.stories.length);

                    // Note: Dates become strings after JSON serialization
                    // This is expected behavior for session storage
                    expect(typeof parsed.createdAt).toBe('string');
                    expect(typeof parsed.expiresAt).toBe('string');
                }),
                { numRuns: 100 }
            );
        });
    });
});