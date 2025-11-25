import React from 'react';
import { StoryView } from '../../types/stories';

export interface ViewersListProps {
    /** List of viewers who have viewed the current story */
    viewers: StoryView[];
    /** Whether to show the component in a compact format */
    compact?: boolean;
    /** Maximum number of viewers to display before showing count */
    maxVisible?: number;
    /** Custom CSS classes */
    className?: string;
}

/**
 * ViewersList Component
 * 
 * Displays a list of users who viewed the current story with avatars, usernames, and timestamps.
 * Handles empty states when no views exist.
 * 
 * Requirements:
 * - 3.2: Show list of all viewers who have viewed that specific story
 * - 3.5: Display viewer avatars, usernames, and view timestamps
 */
export const ViewersList: React.FC<ViewersListProps> = ({
    viewers,
    compact = false,
    maxVisible = 5,
    className = ''
}) => {
    // Handle empty state when no views exist
    if (viewers.length === 0) {
        return (
            <div
                className={`flex items-center justify-center p-4 text-gray-500 ${className}`}
                role="status"
                aria-label="No story viewers"
            >
                <div className="text-center">
                    <div className="text-sm">No views yet</div>
                    <div className="text-xs mt-1">Be the first to view this story</div>
                </div>
            </div>
        );
    }

    // Sort viewers by most recent first
    const sortedViewers = [...viewers].sort((a, b) =>
        new Date(b.viewedAt).getTime() - new Date(a.viewedAt).getTime()
    );

    const visibleViewers = sortedViewers.slice(0, maxVisible);
    const remainingCount = Math.max(0, sortedViewers.length - maxVisible);

    const formatTimestamp = (date: Date): string => {
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMinutes = Math.floor(diffMs / (1000 * 60));
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

        if (diffMinutes < 1) return 'Just now';
        if (diffMinutes < 60) return `${diffMinutes}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;

        return date.toLocaleDateString();
    };

    if (compact) {
        return (
            <div
                className={`flex items-center space-x-1 ${className}`}
                role="group"
                aria-label={`Story viewed by ${viewers.length} ${viewers.length === 1 ? 'person' : 'people'}`}
            >
                {/* Show first few viewer avatars */}
                <div className="flex -space-x-2" role="list" aria-label="Recent viewers">
                    {visibleViewers.slice(0, 3).map((viewer, index) => (
                        <img
                            key={viewer.viewerId}
                            src={viewer.viewerAvatarUrl}
                            alt={`${viewer.viewerUsername} viewed this story`}
                            className="w-6 h-6 rounded-full border-2 border-white bg-gray-200"
                            style={{ zIndex: 3 - index }}
                            role="listitem"
                            onError={(e) => {
                                // Fallback for broken avatar URLs
                                const target = e.target as HTMLImageElement;
                                target.src = `data:image/svg+xml;base64,${btoa(`
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="12" cy="12" r="12" fill="#E5E7EB"/>
                    <circle cx="12" cy="10" r="3" fill="#9CA3AF"/>
                    <path d="M6.168 18.849A7.5 7.5 0 0 1 12 16.5a7.5 7.5 0 0 1 5.832 2.349" fill="#9CA3AF"/>
                  </svg>
                `)}`;
                            }}
                        />
                    ))}
                </div>

                {/* View count */}
                <span className="text-xs text-gray-600 ml-2" aria-live="polite">
                    {viewers.length} view{viewers.length !== 1 ? 's' : ''}
                </span>
            </div>
        );
    }

    return (
        <div
            className={`bg-white rounded-lg shadow-sm border ${className}`}
            role="region"
            aria-labelledby="viewers-heading"
        >
            {/* Header */}
            <div className="px-4 py-3 border-b border-gray-100">
                <h3 id="viewers-heading" className="text-sm font-medium text-gray-900">
                    Viewed by {viewers.length} {viewers.length === 1 ? 'person' : 'people'}
                </h3>
            </div>

            {/* Viewers list */}
            <div
                className="max-h-64 overflow-y-auto"
                role="list"
                aria-label="List of story viewers"
            >
                {visibleViewers.map((viewer) => (
                    <div
                        key={viewer.viewerId}
                        className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors"
                        role="listitem"
                        aria-label={`${viewer.viewerUsername} viewed ${formatTimestamp(new Date(viewer.viewedAt))}`}
                    >
                        <div className="flex items-center space-x-3">
                            {/* Avatar */}
                            <img
                                src={viewer.viewerAvatarUrl}
                                alt={`${viewer.viewerUsername}'s profile picture`}
                                className="w-10 h-10 rounded-full bg-gray-200"
                                onError={(e) => {
                                    // Fallback for broken avatar URLs
                                    const target = e.target as HTMLImageElement;
                                    target.src = `data:image/svg+xml;base64,${btoa(`
                    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="20" cy="20" r="20" fill="#E5E7EB"/>
                      <circle cx="20" cy="16" r="5" fill="#9CA3AF"/>
                      <path d="M10.28 30.748A12.5 12.5 0 0 1 20 27.5a12.5 12.5 0 0 1 9.72 3.248" fill="#9CA3AF"/>
                    </svg>
                  `)}`;
                                }}
                            />

                            {/* Username */}
                            <div>
                                <div className="text-sm font-medium text-gray-900">
                                    {viewer.viewerUsername}
                                </div>
                            </div>
                        </div>

                        {/* Timestamp */}
                        <div className="text-xs text-gray-500">
                            <time dateTime={new Date(viewer.viewedAt).toISOString()}>
                                {formatTimestamp(new Date(viewer.viewedAt))}
                            </time>
                        </div>
                    </div>
                ))}

                {/* Show remaining count if there are more viewers */}
                {remainingCount > 0 && (
                    <div
                        className="px-4 py-3 text-center border-t border-gray-100"
                        role="status"
                        aria-label={`${remainingCount} additional viewers not shown`}
                    >
                        <span className="text-sm text-gray-500">
                            and {remainingCount} more {remainingCount === 1 ? 'person' : 'people'}
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ViewersList;