import {
    StoryCollection,
    StoryItem,
    StoryCreator,
    StoryMetadata,
    StoryView,
    ViewTrackingData,
    StoryNavigationState,
    LoadingState
} from '../types/stories';

// Error types for validation failures
export class ValidationError extends Error {
    constructor(
        message: string,
        public field: string,
        public value: unknown
    ) {
        super(message);
        this.name = 'ValidationError';
    }
}

export class SchemaValidationError extends Error {
    constructor(
        message: string,
        public errors: ValidationError[]
    ) {
        super(message);
        this.name = 'SchemaValidationError';
    }
}

// Type guard utilities
export function isString(value: unknown): value is string {
    return typeof value === 'string';
}

export function isNumber(value: unknown): value is number {
    return typeof value === 'number' && !isNaN(value);
}

export function isDate(value: unknown): value is Date {
    return value instanceof Date && !isNaN(value.getTime());
}

export function isArray<T>(value: unknown, itemValidator?: (item: unknown) => item is T): value is T[] {
    if (!Array.isArray(value)) return false;
    if (!itemValidator) return true;
    return value.every(itemValidator);
}

// Story Creator validation
export function isStoryCreator(value: unknown): value is StoryCreator {
    if (!value || typeof value !== 'object') return false;

    const obj = value as Record<string, unknown>;

    return (
        isString(obj.id) && obj.id.length > 0 &&
        isString(obj.username) && obj.username.length > 0 &&
        isString(obj.displayName) && obj.displayName.length > 0 &&
        isString(obj.avatarUrl) && obj.avatarUrl.length > 0 &&
        typeof obj.isVerified === 'boolean'
    );
}

// Story Metadata validation
export function isStoryMetadata(value: unknown): value is StoryMetadata {
    if (!value || typeof value !== 'object') return false;

    const obj = value as Record<string, unknown>;

    return (
        (obj.caption === undefined || isString(obj.caption)) &&
        (obj.location === undefined || isString(obj.location)) &&
        isArray(obj.tags, isString) &&
        isArray(obj.mentions, isString)
    );
}

// Story Item validation
export function isStoryItem(value: unknown): value is StoryItem {
    if (!value || typeof value !== 'object') return false;

    const obj = value as Record<string, unknown>;

    return (
        isString(obj.id) && obj.id.length > 0 &&
        (obj.type === 'image' || obj.type === 'video') &&
        isString(obj.contentUrl) && obj.contentUrl.length > 0 &&
        (obj.thumbnailUrl === undefined || isString(obj.thumbnailUrl)) &&
        isNumber(obj.duration) && obj.duration > 0 &&
        isDate(obj.createdAt) &&
        (obj.metadata === undefined || isStoryMetadata(obj.metadata))
    );
}

// Story Collection validation
export function isStoryCollection(value: unknown): value is StoryCollection {
    if (!value || typeof value !== 'object') return false;

    const obj = value as Record<string, unknown>;

    return (
        isString(obj.id) && obj.id.length > 0 &&
        isStoryCreator(obj.creator) &&
        isArray(obj.stories, isStoryItem) && obj.stories.length > 0 &&
        isDate(obj.createdAt) &&
        isDate(obj.expiresAt) &&
        obj.expiresAt > obj.createdAt
    );
}

// Story View validation
export function isStoryView(value: unknown): value is StoryView {
    if (!value || typeof value !== 'object') return false;

    const obj = value as Record<string, unknown>;

    return (
        isString(obj.storyId) && obj.storyId.length > 0 &&
        isString(obj.viewerId) && obj.viewerId.length > 0 &&
        isString(obj.viewerUsername) && obj.viewerUsername.length > 0 &&
        isString(obj.viewerAvatarUrl) && obj.viewerAvatarUrl.length > 0 &&
        isDate(obj.viewedAt) &&
        isString(obj.sessionId) && obj.sessionId.length > 0
    );
}

// View Tracking Data validation
export function isViewTrackingData(value: unknown): value is ViewTrackingData {
    if (!value || typeof value !== 'object') return false;

    const obj = value as Record<string, unknown>;

    if (!obj.views || typeof obj.views !== 'object') return false;

    // Validate views record
    const views = obj.views as Record<string, unknown>;
    for (const [storyId, viewList] of Object.entries(views)) {
        if (!isString(storyId) || !isArray(viewList, isStoryView)) {
            return false;
        }
    }

    return (
        isString(obj.sessionId) && obj.sessionId.length > 0 &&
        isDate(obj.lastUpdated)
    );
}

// Loading State validation
export function isLoadingState(value: unknown): value is LoadingState {
    return value === 'idle' || value === 'loading' || value === 'loaded' || value === 'error';
}

// Story Navigation State validation
export function isStoryNavigationState(value: unknown): value is StoryNavigationState {
    if (!value || typeof value !== 'object') return false;

    const obj = value as Record<string, unknown>;

    if (!obj.loadingStates || typeof obj.loadingStates !== 'object') return false;

    // Validate loading states record
    const loadingStates = obj.loadingStates as Record<string, unknown>;
    for (const [storyId, state] of Object.entries(loadingStates)) {
        if (!isString(storyId) || !isLoadingState(state)) {
            return false;
        }
    }

    return (
        isArray(obj.collections, isStoryCollection) &&
        isNumber(obj.currentCollectionIndex) && obj.currentCollectionIndex >= 0 &&
        isNumber(obj.currentStoryIndex) && obj.currentStoryIndex >= 0 &&
        typeof obj.isPlaying === 'boolean' &&
        isNumber(obj.progress) && obj.progress >= 0 && obj.progress <= 100
    );
}

// Data sanitization utilities
export function sanitizeString(value: unknown): string {
    if (!isString(value)) return '';
    return value.trim();
}

export function sanitizeUrl(value: unknown): string {
    const sanitized = sanitizeString(value);
    if (!sanitized) return '';

    try {
        new URL(sanitized);
        return sanitized;
    } catch {
        return '';
    }
}

export function sanitizeNumber(value: unknown, min = 0, max = Number.MAX_SAFE_INTEGER): number {
    if (!isNumber(value)) return min;
    return Math.max(min, Math.min(max, value));
}

export function sanitizeArray<T>(
    value: unknown,
    itemSanitizer: (item: unknown) => T
): T[] {
    if (!Array.isArray(value)) return [];
    return value.map(itemSanitizer).filter(item => item !== null && item !== undefined);
}

// Comprehensive validation functions with detailed error reporting
export function validateStoryCreator(value: unknown): StoryCreator {
    const errors: ValidationError[] = [];

    if (!value || typeof value !== 'object') {
        throw new SchemaValidationError('Invalid story creator object', [
            new ValidationError('Must be an object', 'root', value)
        ]);
    }

    const obj = value as Record<string, unknown>;

    if (!isString(obj.id) || obj.id.length === 0) {
        errors.push(new ValidationError('ID must be a non-empty string', 'id', obj.id));
    }

    if (!isString(obj.username) || obj.username.length === 0) {
        errors.push(new ValidationError('Username must be a non-empty string', 'username', obj.username));
    }

    if (!isString(obj.displayName) || obj.displayName.length === 0) {
        errors.push(new ValidationError('Display name must be a non-empty string', 'displayName', obj.displayName));
    }

    if (!isString(obj.avatarUrl) || obj.avatarUrl.length === 0) {
        errors.push(new ValidationError('Avatar URL must be a non-empty string', 'avatarUrl', obj.avatarUrl));
    }

    if (typeof obj.isVerified !== 'boolean') {
        errors.push(new ValidationError('isVerified must be a boolean', 'isVerified', obj.isVerified));
    }

    if (errors.length > 0) {
        throw new SchemaValidationError('Story creator validation failed', errors);
    }

    return obj as unknown as StoryCreator;
}

export function validateStoryItem(value: unknown): StoryItem {
    const errors: ValidationError[] = [];

    if (!value || typeof value !== 'object') {
        throw new SchemaValidationError('Invalid story item object', [
            new ValidationError('Must be an object', 'root', value)
        ]);
    }

    const obj = value as Record<string, unknown>;

    if (!isString(obj.id) || obj.id.length === 0) {
        errors.push(new ValidationError('ID must be a non-empty string', 'id', obj.id));
    }

    if (obj.type !== 'image' && obj.type !== 'video') {
        errors.push(new ValidationError('Type must be "image" or "video"', 'type', obj.type));
    }

    if (!isString(obj.contentUrl) || obj.contentUrl.length === 0) {
        errors.push(new ValidationError('Content URL must be a non-empty string', 'contentUrl', obj.contentUrl));
    }

    if (!isNumber(obj.duration) || obj.duration <= 0) {
        errors.push(new ValidationError('Duration must be a positive number', 'duration', obj.duration));
    }

    if (!isDate(obj.createdAt)) {
        errors.push(new ValidationError('Created at must be a valid date', 'createdAt', obj.createdAt));
    }

    if (obj.metadata !== undefined && !isStoryMetadata(obj.metadata)) {
        errors.push(new ValidationError('Metadata must be valid story metadata', 'metadata', obj.metadata));
    }

    if (errors.length > 0) {
        throw new SchemaValidationError('Story item validation failed', errors);
    }

    return obj as unknown as StoryItem;
}

export function validateStoryCollection(value: unknown): StoryCollection {
    const errors: ValidationError[] = [];

    if (!value || typeof value !== 'object') {
        throw new SchemaValidationError('Invalid story collection object', [
            new ValidationError('Must be an object', 'root', value)
        ]);
    }

    const obj = value as Record<string, unknown>;

    if (!isString(obj.id) || obj.id.length === 0) {
        errors.push(new ValidationError('ID must be a non-empty string', 'id', obj.id));
    }

    if (!isStoryCreator(obj.creator)) {
        errors.push(new ValidationError('Creator must be a valid story creator', 'creator', obj.creator));
    }

    if (!isArray(obj.stories, isStoryItem) || obj.stories.length === 0) {
        errors.push(new ValidationError('Stories must be a non-empty array of story items', 'stories', obj.stories));
    }

    if (!isDate(obj.createdAt)) {
        errors.push(new ValidationError('Created at must be a valid date', 'createdAt', obj.createdAt));
    }

    if (!isDate(obj.expiresAt)) {
        errors.push(new ValidationError('Expires at must be a valid date', 'expiresAt', obj.expiresAt));
    }

    if (isDate(obj.createdAt) && isDate(obj.expiresAt) && obj.expiresAt <= obj.createdAt) {
        errors.push(new ValidationError('Expires at must be after created at', 'expiresAt', obj.expiresAt));
    }

    if (errors.length > 0) {
        throw new SchemaValidationError('Story collection validation failed', errors);
    }

    return obj as unknown as StoryCollection;
}