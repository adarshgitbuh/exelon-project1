import React from 'react';
import { StoryView } from '../../types/stories';

export interface ViewCountDisplayProps {
    /** Current view count */
    viewCount: number;
    /** List of recent viewers (optional, for showing avatars) */
    recentViewers?: StoryView[];
    /** Whether to show viewer avatars */
    showAvatars?: boolean;
    /** Maximum number of avatars to display */
    maxAvatars?: number;
    /** Size variant for the display */
    size?: 'small' | 'medium' | 'large';
    /** Custom CSS classes */
    className?: string;
    /** Click handler for when the view count is clicked */
    onClick?: () => void;
}

/**
 * ViewCountDisplay Component
 * 
 * Displays view count and optionally recent viewer avatars for story analytics.
 * Provides a compact way to show engagement metrics.
 * 
 * Requirements:
 * - 3.4: Create view count display and analytics
 */
export const ViewCountDisplay: React.FC<ViewCountDisplayProps> = ({
    viewCount,
    recentViewers = [],
    showAvatars = true,
    maxAvatars = 3,
    size = 'medium',
    className = '',
    onClick
}) => {
    // Size-based styling
    const sizeClasses = {
        small: {
            container: 'text-xs',
            avatar: 'w-4 h-4',
            spacing: '-space-x-1',
            text: 'text-xs'
        },
        medium: {
            container: 'text-sm',
            avatar: 'w-6 h-6',
            spacing: '-space-x-1.5',
            text: 'text-sm'
        },
        large: {
            container: 'text-base',
            avatar: 'w-8 h-8',
            spacing: '-space-x-2',
            text: 'text-base'
        }
    };

    const styles = sizeClasses[size];

    // Sort viewers by most recent first and limit to maxAvatars
    const displayViewers = recentViewers
        .sort((a, b) => new Date(b.viewedAt).getTime() - new Date(a.viewedAt).getTime())
        .slice(0, maxAvatars);

    const remainingCount = Math.max(0, viewCount - maxAvatars);

    // Handle empty state
    if (viewCount === 0) {
        return (
            <div className={`flex items-center text-gray-500 ${styles.container} ${className}`}>
                <span className={styles.text}>No views</span>
            </div>
        );
    }

    return (
        <div
            className={`flex items-center space-x-2 ${styles.container} ${className} ${onClick ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}`}
            onClick={onClick}
            role={onClick ? 'button' : undefined}
            tabIndex={onClick ? 0 : undefined}
            onKeyDown={onClick ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onClick();
                }
            } : undefined}
        >
            {/* Viewer Avatars */}
            {showAvatars && displayViewers.length > 0 && (
                <div className={`flex ${styles.spacing}`}>
                    {displayViewers.map((viewer, index) => (
                        <img
                            key={viewer.viewerId}
                            src={viewer.viewerAvatarUrl}
                            alt={viewer.viewerUsername}
                            className={`${styles.avatar} rounded-full border-2 border-white bg-gray-200`}
                            style={{ zIndex: maxAvatars - index }}
                            onError={(e) => {
                                // Fallback for broken avatar URLs
                                const target = e.target as HTMLImageElement;
                                const svgSize = size === 'small' ? '16' : size === 'medium' ? '24' : '32';
                                target.src = `data:image/svg+xml;base64,${btoa(`
                  <svg width="${svgSize}" height="${svgSize}" viewBox="0 0 ${svgSize} ${svgSize}" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="${parseInt(svgSize) / 2}" cy="${parseInt(svgSize) / 2}" r="${parseInt(svgSize) / 2}" fill="#E5E7EB"/>
                    <circle cx="${parseInt(svgSize) / 2}" cy="${parseInt(svgSize) * 0.4}" r="${parseInt(svgSize) * 0.15}" fill="#9CA3AF"/>
                    <path d="M${parseInt(svgSize) * 0.25} ${parseInt(svgSize) * 0.85}A${parseInt(svgSize) * 0.3} ${parseInt(svgSize) * 0.3} 0 0 1 ${parseInt(svgSize) / 2} ${parseInt(svgSize) * 0.7}a${parseInt(svgSize) * 0.3} ${parseInt(svgSize) * 0.3} 0 0 1 ${parseInt(svgSize) * 0.25} ${parseInt(svgSize) * 0.15}" fill="#9CA3AF"/>
                  </svg>
                `)}`;
                            }}
                        />
                    ))}

                    {/* Show remaining count if there are more viewers */}
                    {remainingCount > 0 && (
                        <div
                            className={`${styles.avatar} rounded-full border-2 border-white bg-gray-400 flex items-center justify-center text-white font-medium`}
                            style={{ zIndex: 0 }}
                        >
                            <span className={size === 'small' ? 'text-xs' : size === 'medium' ? 'text-xs' : 'text-sm'}>
                                +{remainingCount}
                            </span>
                        </div>
                    )}
                </div>
            )}

            {/* View Count Text */}
            <span className={`text-gray-700 ${styles.text}`}>
                {viewCount} view{viewCount !== 1 ? 's' : ''}
            </span>
        </div>
    );
};

export default ViewCountDisplay;