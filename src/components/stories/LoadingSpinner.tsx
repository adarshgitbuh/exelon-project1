'use client';

import React from 'react';

export interface LoadingSpinnerProps {
    size?: 'small' | 'medium' | 'large';
    color?: 'white' | 'gray' | 'blue';
    className?: string;
    message?: string;
    fullScreen?: boolean;
}

/**
 * LoadingSpinner Component
 * 
 * Provides consistent loading indicators with different sizes and colors.
 * Can be used as a full-screen overlay or inline component.
 */
export function LoadingSpinner({
    size = 'medium',
    color = 'white',
    className = '',
    message,
    fullScreen = false
}: LoadingSpinnerProps) {
    const sizeClasses = {
        small: 'w-4 h-4',
        medium: 'w-8 h-8',
        large: 'w-12 h-12'
    };

    const colorClasses = {
        white: 'border-white/30 border-t-white',
        gray: 'border-gray-300 border-t-gray-600',
        blue: 'border-blue-200 border-t-blue-600'
    };

    const textColorClasses = {
        white: 'text-white',
        gray: 'text-gray-600',
        blue: 'text-blue-600'
    };

    const spinnerElement = (
        <div className="flex flex-col items-center space-y-3">
            <div
                className={`animate-spin rounded-full border-2 ${sizeClasses[size]} ${colorClasses[color]} ${className}`}
                role="status"
                aria-label={message || 'Loading'}
            >
                <span className="sr-only">{message || 'Loading...'}</span>
            </div>
            {message && (
                <p className={`text-sm ${textColorClasses[color]}`} aria-live="polite">
                    {message}
                </p>
            )}
        </div>
    );

    if (fullScreen) {
        return (
            <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
                role="dialog"
                aria-modal="true"
                aria-label="Loading content"
            >
                {spinnerElement}
            </div>
        );
    }

    return (
        <div className="flex items-center justify-center p-4">
            {spinnerElement}
        </div>
    );
}

/**
 * Skeleton loading component for story content
 */
export function StorySkeleton({ className = '' }: { className?: string }) {
    return (
        <div className={`animate-pulse bg-gray-300 ${className}`} role="status" aria-label="Loading story content">
            <div className="w-full h-full bg-gradient-to-r from-gray-300 via-gray-200 to-gray-300 bg-[length:200%_100%] animate-[shimmer_2s_infinite]" />
            <span className="sr-only">Loading story content...</span>
        </div>
    );
}

/**
 * Progress bar skeleton for loading states
 */
export function ProgressSkeleton({ count = 3, className = '' }: { count?: number; className?: string }) {
    return (
        <div className={`flex space-x-1 ${className}`} role="status" aria-label="Loading progress indicators">
            {Array.from({ length: count }).map((_, index) => (
                <div
                    key={index}
                    className="flex-1 h-1 bg-gray-400/50 rounded-full animate-pulse"
                    style={{ animationDelay: `${index * 0.2}s` }}
                />
            ))}
            <span className="sr-only">Loading progress indicators...</span>
        </div>
    );
}

export default LoadingSpinner;