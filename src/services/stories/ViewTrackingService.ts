import { StoryView, ViewTrackingData } from '../../types/stories';

/**
 * Service for managing story view tracking using session storage
 * Handles recording, retrieving, and managing story view data
 */
export class ViewTrackingService {
    private static readonly STORAGE_KEY = 'instagram_stories_view_tracking';
    private sessionId: string;

    constructor() {
        this.sessionId = this.generateSessionId();
        this.initializeStorage();
    }

    /**
     * Records a view for a specific story
     * Requirements: 3.1 - Record viewer identity and timestamp in Session Storage
     */
    recordView(storyId: string, viewerId: string, viewerUsername: string, viewerAvatarUrl: string): void {
        try {
            const trackingData = this.getTrackingData();

            // Initialize views array for story if it doesn't exist
            if (!trackingData.views[storyId]) {
                trackingData.views[storyId] = [];
            }

            // Check if this viewer has already viewed this story in this session
            const existingView = trackingData.views[storyId].find(view => view.viewerId === viewerId);

            if (!existingView) {
                // Requirement 3.5 - Maintain separate records for each viewer
                const newView: StoryView = {
                    storyId,
                    viewerId,
                    viewerUsername,
                    viewerAvatarUrl,
                    viewedAt: new Date(),
                    sessionId: this.sessionId
                };

                trackingData.views[storyId].push(newView);
                trackingData.lastUpdated = new Date();

                this.saveTrackingData(trackingData);
            }
        } catch (error) {
            console.error('Failed to record story view:', error);
            // Gracefully handle storage errors - don't throw to avoid breaking the app
        }
    }

    /**
     * Retrieves all viewers for a specific story
     * Requirements: 3.2 - Show list of all viewers who have viewed that specific story
     */
    getViewers(storyId: string): StoryView[] {
        try {
            const trackingData = this.getTrackingData();
            return trackingData.views[storyId] || [];
        } catch (error) {
            console.error('Failed to retrieve story viewers:', error);
            return [];
        }
    }

    /**
     * Gets the total view count for a specific story
     */
    getViewCount(storyId: string): number {
        return this.getViewers(storyId).length;
    }

    /**
     * Clears all view tracking data for the current session
     */
    clearSessionViews(): void {
        try {
            const emptyData: ViewTrackingData = {
                views: {},
                sessionId: this.sessionId,
                lastUpdated: new Date()
            };
            this.saveTrackingData(emptyData);
        } catch (error) {
            console.error('Failed to clear session views:', error);
        }
    }

    /**
     * Gets all view tracking data
     * Requirements: 3.3 - Persist and display data throughout the user session
     */
    getAllViews(): Record<string, StoryView[]> {
        try {
            const trackingData = this.getTrackingData();
            return trackingData.views;
        } catch (error) {
            console.error('Failed to retrieve all views:', error);
            return {};
        }
    }

    /**
     * Checks if a specific user has viewed a specific story
     */
    hasUserViewed(storyId: string, viewerId: string): boolean {
        const viewers = this.getViewers(storyId);
        return viewers.some(view => view.viewerId === viewerId);
    }

    /**
     * Gets the current session ID
     */
    getSessionId(): string {
        return this.sessionId;
    }

    /**
     * Private method to retrieve tracking data from session storage
     * Requirements: 3.3 - Persist data throughout user session
     * Requirements: 3.4 - Start with empty data for new sessions
     */
    private getTrackingData(): ViewTrackingData {
        // Check if we're in a browser environment
        if (typeof window === 'undefined' || typeof sessionStorage === 'undefined') {
            return {
                views: {},
                sessionId: this.sessionId,
                lastUpdated: new Date()
            };
        }

        try {
            const stored = sessionStorage.getItem(ViewTrackingService.STORAGE_KEY);

            if (stored) {
                const parsed = JSON.parse(stored);
                // Validate that the stored data has the correct structure
                if (this.isValidTrackingData(parsed)) {
                    // Convert date strings back to Date objects
                    return this.deserializeTrackingData(parsed);
                }
            }
        } catch (error) {
            console.error('Failed to parse stored tracking data:', error);
        }

        // Return empty data structure for new sessions or invalid data
        return {
            views: {},
            sessionId: this.sessionId,
            lastUpdated: new Date()
        };
    }

    /**
     * Private method to save tracking data to session storage
     * Handles serialization with error handling
     */
    private saveTrackingData(data: ViewTrackingData): void {
        // Check if we're in a browser environment
        if (typeof window === 'undefined' || typeof sessionStorage === 'undefined') {
            return; // Silently return on server-side
        }

        try {
            const serialized = this.serializeTrackingData(data);
            sessionStorage.setItem(ViewTrackingService.STORAGE_KEY, JSON.stringify(serialized));
        } catch (error) {
            console.error('Failed to save tracking data to session storage:', error);
            // Handle quota exceeded or other storage errors gracefully
            if (error instanceof DOMException && error.name === 'QuotaExceededError') {
                // Implement LRU eviction strategy - remove oldest views
                this.evictOldestViews(data);
                try {
                    const serialized = this.serializeTrackingData(data);
                    sessionStorage.setItem(ViewTrackingService.STORAGE_KEY, JSON.stringify(serialized));
                } catch (retryError) {
                    console.error('Failed to save tracking data after eviction:', retryError);
                }
            }
        }
    }

    /**
     * Initialize storage on service creation
     */
    private initializeStorage(): void {
        // Ensure we have valid tracking data structure
        const data = this.getTrackingData();
        this.saveTrackingData(data);
    }

    /**
     * Generate a unique session ID
     */
    private generateSessionId(): string {
        return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Validate that stored data has the correct structure
     */
    private isValidTrackingData(data: any): boolean {
        return (
            data &&
            typeof data === 'object' &&
            typeof data.views === 'object' &&
            typeof data.sessionId === 'string' &&
            data.lastUpdated
        );
    }

    /**
     * Serialize tracking data for storage (convert Dates to strings)
     */
    private serializeTrackingData(data: ViewTrackingData): any {
        return {
            ...data,
            lastUpdated: data.lastUpdated.toISOString(),
            views: Object.fromEntries(
                Object.entries(data.views).map(([storyId, views]) => [
                    storyId,
                    views.map(view => ({
                        ...view,
                        viewedAt: view.viewedAt.toISOString()
                    }))
                ])
            )
        };
    }

    /**
     * Deserialize tracking data from storage (convert strings back to Dates)
     */
    private deserializeTrackingData(data: any): ViewTrackingData {
        return {
            ...data,
            lastUpdated: new Date(data.lastUpdated),
            views: Object.fromEntries(
                Object.entries(data.views).map(([storyId, views]) => [
                    storyId,
                    (views as any[]).map(view => ({
                        ...view,
                        viewedAt: new Date(view.viewedAt)
                    }))
                ])
            )
        };
    }

    /**
     * Implement LRU eviction strategy when storage quota is exceeded
     */
    private evictOldestViews(data: ViewTrackingData): void {
        // Collect all views with their timestamps
        const allViews: Array<{ storyId: string; view: StoryView; index: number }> = [];

        Object.entries(data.views).forEach(([storyId, views]) => {
            views.forEach((view, index) => {
                allViews.push({ storyId, view, index });
            });
        });

        // Sort by viewedAt timestamp (oldest first)
        allViews.sort((a, b) => a.view.viewedAt.getTime() - b.view.viewedAt.getTime());

        // Remove oldest 25% of views
        const toRemove = Math.ceil(allViews.length * 0.25);

        for (let i = 0; i < toRemove && i < allViews.length; i++) {
            const { storyId, index } = allViews[i];
            if (data.views[storyId] && data.views[storyId][index]) {
                data.views[storyId].splice(index, 1);

                // Clean up empty arrays
                if (data.views[storyId].length === 0) {
                    delete data.views[storyId];
                }
            }
        }
    }
}

// Export a singleton instance for use throughout the application
export const viewTrackingService = new ViewTrackingService();