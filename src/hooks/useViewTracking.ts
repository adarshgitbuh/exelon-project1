import { useEffect, useCallback } from 'react';
import { viewTrackingService } from '../services/stories/ViewTrackingService';
import { StoryView } from '../types/stories';
import { useStoryContext } from '../contexts/StoryContext';

/**
 * Custom hook for integrating view tracking with story viewing events
 * 
 * Requirements:
 * - 3.1: Connect ViewTrackingService to story viewing events
 * - 3.3: Add automatic view recording when stories are displayed
 * - 3.4: Create view count display and analytics
 */
export interface UseViewTrackingOptions {
    /** Current viewer's user ID */
    viewerId: string;
    /** Current viewer's username */
    viewerUsername: string;
    /** Current viewer's avatar URL */
    viewerAvatarUrl: string;
    /** Whether to automatically record views when stories change */
    autoRecord?: boolean;
    /** Delay in milliseconds before recording a view (to avoid accidental views) */
    recordDelay?: number;
}

export interface ViewTrackingHookReturn {
    /** Record a view for the current story */
    recordView: (storyId?: string) => void;
    /** Get viewers for a specific story */
    getViewers: (storyId: string) => StoryView[];
    /** Get view count for a specific story */
    getViewCount: (storyId: string) => number;
    /** Get viewers for the currently displayed story */
    getCurrentStoryViewers: () => StoryView[];
    /** Get view count for the currently displayed story */
    getCurrentStoryViewCount: () => number;
    /** Check if current user has viewed a specific story */
    hasViewed: (storyId: string) => boolean;
    /** Check if current user has viewed the currently displayed story */
    hasViewedCurrent: () => boolean;
    /** Clear all view tracking data */
    clearViews: () => void;
    /** Get all view data for analytics */
    getAllViews: () => Record<string, StoryView[]>;
}

export function useViewTracking({
    viewerId,
    viewerUsername,
    viewerAvatarUrl,
    autoRecord = true,
    recordDelay = 1000 // 1 second delay to avoid accidental views
}: UseViewTrackingOptions): ViewTrackingHookReturn {
    const { state } = useStoryContext();

    // Get current story information
    const currentCollection = state.collections[state.currentCollectionIndex];
    const currentStory = currentCollection?.stories[state.currentStoryIndex];
    const currentStoryId = currentStory?.id;

    // Record a view for a specific story or the current story
    const recordView = useCallback((storyId?: string) => {
        const targetStoryId = storyId || currentStoryId;
        if (targetStoryId) {
            viewTrackingService.recordView(
                targetStoryId,
                viewerId,
                viewerUsername,
                viewerAvatarUrl
            );
        }
    }, [currentStoryId, viewerId, viewerUsername, viewerAvatarUrl]);

    // Get viewers for a specific story
    const getViewers = useCallback((storyId: string): StoryView[] => {
        return viewTrackingService.getViewers(storyId);
    }, []);

    // Get view count for a specific story
    const getViewCount = useCallback((storyId: string): number => {
        return viewTrackingService.getViewCount(storyId);
    }, []);

    // Get viewers for the currently displayed story
    const getCurrentStoryViewers = useCallback((): StoryView[] => {
        if (!currentStoryId) return [];
        return viewTrackingService.getViewers(currentStoryId);
    }, [currentStoryId]);

    // Get view count for the currently displayed story
    const getCurrentStoryViewCount = useCallback((): number => {
        if (!currentStoryId) return 0;
        return viewTrackingService.getViewCount(currentStoryId);
    }, [currentStoryId]);

    // Check if current user has viewed a specific story
    const hasViewed = useCallback((storyId: string): boolean => {
        return viewTrackingService.hasUserViewed(storyId, viewerId);
    }, [viewerId]);

    // Check if current user has viewed the currently displayed story
    const hasViewedCurrent = useCallback((): boolean => {
        if (!currentStoryId) return false;
        return viewTrackingService.hasUserViewed(currentStoryId, viewerId);
    }, [currentStoryId, viewerId]);

    // Clear all view tracking data
    const clearViews = useCallback(() => {
        viewTrackingService.clearSessionViews();
    }, []);

    // Get all view data for analytics
    const getAllViews = useCallback(() => {
        return viewTrackingService.getAllViews();
    }, []);

    // Auto-record views when story changes (with delay to avoid accidental views)
    useEffect(() => {
        if (!autoRecord || !currentStoryId || !state.isPlaying) {
            return;
        }

        // Only record if the user hasn't already viewed this story
        if (hasViewedCurrent()) {
            return;
        }

        const timeoutId = setTimeout(() => {
            // Double-check that we're still on the same story and it's still playing
            if (state.isPlaying && currentStoryId) {
                recordView(currentStoryId);
            }
        }, recordDelay);

        return () => {
            clearTimeout(timeoutId);
        };
    }, [currentStoryId, state.isPlaying, autoRecord, recordDelay, hasViewedCurrent, recordView]);

    return {
        recordView,
        getViewers,
        getViewCount,
        getCurrentStoryViewers,
        getCurrentStoryViewCount,
        hasViewed,
        hasViewedCurrent,
        clearViews,
        getAllViews
    };
}

export default useViewTracking;