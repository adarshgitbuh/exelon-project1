// Core Story Data Interfaces

export interface StoryCreator {
    id: string;
    username: string;
    displayName: string;
    avatarUrl: string;
    isVerified: boolean;
}

export interface StoryMetadata {
    caption?: string;
    location?: string;
    tags: string[];
    mentions: string[];
}

export interface StoryItem {
    id: string;
    type: 'image' | 'video';
    contentUrl: string;
    thumbnailUrl?: string;
    duration: number; // in milliseconds
    createdAt: Date;
    metadata?: StoryMetadata;
}

export interface StoryCollection {
    id: string;
    creator: StoryCreator;
    stories: StoryItem[];
    createdAt: Date;
    expiresAt: Date;
}

// View Tracking Interfaces

export interface StoryView {
    storyId: string;
    viewerId: string;
    viewerUsername: string;
    viewerAvatarUrl: string;
    viewedAt: Date;
    sessionId: string;
}

export interface ViewTrackingData {
    views: Record<string, StoryView[]>;
    sessionId: string;
    lastUpdated: Date;
}

// Navigation State Management

export type LoadingState = 'idle' | 'loading' | 'loaded' | 'error';

export interface StoryNavigationState {
    collections: StoryCollection[];
    currentCollectionIndex: number;
    currentStoryIndex: number;
    isPlaying: boolean;
    progress: number; // 0-100 percentage
    loadingStates: Record<string, LoadingState>;
}

// Content Loading Interfaces

export interface StoryContent {
    storyId: string;
    type: 'image' | 'video';
    contentUrl: string;
    thumbnailUrl?: string;
    blob?: Blob;
    isLoaded: boolean;
    loadProgress: number; // 0-100 percentage
    error?: Error;
}

export interface ContentLoadResult {
    success: boolean;
    content?: StoryContent;
    error?: Error;
    loadTime: number;
}

export interface PreloadProgress {
    totalItems: number;
    loadedItems: number;
    failedItems: number;
    progress: number; // 0-100 percentage
}