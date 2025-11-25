import React, { useState } from 'react';
import { useViewTracking } from '../../hooks/useViewTracking';
import { ViewersList } from './ViewersList';
import { ViewCountDisplay } from './ViewCountDisplay';

/**
 * Example component demonstrating view tracking integration
 * 
 * This component shows how to:
 * - Use the useViewTracking hook with story context
 * - Display view counts and viewer lists
 * - Handle view recording and analytics
 * 
 * Requirements:
 * - 3.1: Connect ViewTrackingService to story viewing events
 * - 3.2: Show list of all viewers who have viewed that specific story
 * - 3.3: Add automatic view recording when stories are displayed
 * - 3.4: Create view count display and analytics
 * - 3.5: Display viewer avatars, usernames, and view timestamps
 */
export const ViewTrackingExample: React.FC = () => {
    const [showViewersList, setShowViewersList] = useState(false);

    // Example viewer configuration - in a real app, this would come from user authentication
    const viewerConfig = {
        viewerId: 'current_user_123',
        viewerUsername: 'current_user',
        viewerAvatarUrl: 'https://example.com/current-user-avatar.jpg',
        autoRecord: true, // Automatically record views when stories are displayed
        recordDelay: 1000 // Wait 1 second before recording to avoid accidental views
    };

    // Initialize view tracking hook
    const {
        recordView,
        getCurrentStoryViewers,
        getCurrentStoryViewCount,
        hasViewedCurrent,
        clearViews,
        getAllViews
    } = useViewTracking(viewerConfig);

    // Get current story data
    const currentViewers = getCurrentStoryViewers();
    const currentViewCount = getCurrentStoryViewCount();
    const hasViewed = hasViewedCurrent();

    // Handle manual view recording (for testing purposes)
    const handleManualRecord = () => {
        recordView();
    };

    // Handle clearing all views (for testing purposes)
    const handleClearViews = () => {
        clearViews();
    };

    // Handle view count click to show/hide viewers list
    const handleViewCountClick = () => {
        setShowViewersList(!showViewersList);
    };

    // Get analytics data
    const allViews = getAllViews();
    const totalStoriesViewed = Object.keys(allViews).length;
    const totalViews = Object.values(allViews).reduce((sum, viewers) => sum + viewers.length, 0);

    return (
        <div className="bg-white rounded-lg shadow-sm border p-6 max-w-md mx-auto">
            <h2 className="text-lg font-semibold mb-4">View Tracking Demo</h2>

            {/* Current Story View Status */}
            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                <h3 className="text-sm font-medium text-gray-700 mb-2">Current Story</h3>
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Viewed by you:</span>
                        <span className={`text-sm font-medium ${hasViewed ? 'text-green-600' : 'text-gray-400'}`}>
                            {hasViewed ? 'Yes' : 'No'}
                        </span>
                    </div>

                    {/* View Count Display with click to show viewers */}
                    <ViewCountDisplay
                        viewCount={currentViewCount}
                        recentViewers={currentViewers}
                        showAvatars={true}
                        maxAvatars={3}
                        size="medium"
                        onClick={handleViewCountClick}
                        className="justify-start"
                    />
                </div>
            </div>

            {/* Viewers List (toggleable) */}
            {showViewersList && (
                <div className="mb-4">
                    <ViewersList
                        viewers={currentViewers}
                        compact={false}
                        maxVisible={5}
                    />
                </div>
            )}

            {/* Analytics Summary */}
            <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                <h3 className="text-sm font-medium text-blue-700 mb-2">Session Analytics</h3>
                <div className="space-y-1 text-sm text-blue-600">
                    <div>Stories with views: {totalStoriesViewed}</div>
                    <div>Total views recorded: {totalViews}</div>
                </div>
            </div>

            {/* Control Buttons (for testing) */}
            <div className="space-y-2">
                <button
                    onClick={handleManualRecord}
                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                >
                    Record View Manually
                </button>

                <button
                    onClick={handleClearViews}
                    className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                >
                    Clear All Views
                </button>
            </div>

            {/* Integration Notes */}
            <div className="mt-4 p-3 bg-yellow-50 rounded-lg">
                <h4 className="text-xs font-medium text-yellow-700 mb-1">Integration Notes:</h4>
                <ul className="text-xs text-yellow-600 space-y-1">
                    <li>• Views are automatically recorded when stories play</li>
                    <li>• Data persists throughout the browser session</li>
                    <li>• Click view count to toggle viewers list</li>
                    <li>• Duplicate views from same user are prevented</li>
                </ul>
            </div>
        </div>
    );
};

export default ViewTrackingExample;