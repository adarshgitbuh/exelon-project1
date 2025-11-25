'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { StoryItem, LoadingState } from '../../types/stories';
import { useStoryContext } from '../../contexts/StoryContext';

export interface StoryDisplayProps {
    story: StoryItem;
    isActive: boolean;
    onLoadComplete?: () => void;
    onLoadError?: (error: Error) => void;
    className?: string;
}

export function StoryDisplay({
    story,
    isActive,
    onLoadComplete,
    onLoadError,
    className = ''
}: StoryDisplayProps) {
    const { state, setLoadingState } = useStoryContext();
    const [imageError, setImageError] = useState(false);
    const [videoError, setVideoError] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);
    const imageRef = useRef<HTMLImageElement>(null);

    const loadingState = state.loadingStates[story.id] || 'idle';

    // Preload content when story becomes active or is next
    useEffect(() => {
        if (isActive || loadingState === 'idle') {
            setLoadingState(story.id, 'loading');

            if (story.type === 'image') {
                preloadImage();
            } else if (story.type === 'video') {
                preloadVideo();
            }
        }
    }, [story.id, story.type, isActive, loadingState, setLoadingState]);

    // Handle video playback when story becomes active
    useEffect(() => {
        const video = videoRef.current;
        if (!video || story.type !== 'video') return;

        if (isActive && loadingState === 'loaded' && !videoError) {
            video.currentTime = 0;
            video.play().catch((error) => {
                console.warn('Video autoplay failed:', error);
                // Autoplay might be blocked, but this is not necessarily an error
            });
        } else {
            video.pause();
        }
    }, [isActive, loadingState, videoError, story.type]);

    const preloadImage = useCallback(() => {
        const img = new Image();

        img.onload = () => {
            setLoadingState(story.id, 'loaded');
            setImageError(false);
            onLoadComplete?.();
        };

        img.onerror = () => {
            const error = new Error(`Failed to load image: ${story.contentUrl}`);
            setLoadingState(story.id, 'error');
            setImageError(true);
            onLoadError?.(error);
        };

        img.src = story.contentUrl;
    }, [story.id, story.contentUrl, setLoadingState, onLoadComplete, onLoadError]);

    const preloadVideo = useCallback(() => {
        const video = document.createElement('video');

        video.onloadeddata = () => {
            setLoadingState(story.id, 'loaded');
            setVideoError(false);
            onLoadComplete?.();
        };

        video.onerror = () => {
            const error = new Error(`Failed to load video: ${story.contentUrl}`);
            setLoadingState(story.id, 'error');
            setVideoError(true);
            onLoadError?.(error);
        };

        video.src = story.contentUrl;
        video.load();
    }, [story.id, story.contentUrl, setLoadingState, onLoadComplete, onLoadError]);

    const handleImageLoad = useCallback(() => {
        setLoadingState(story.id, 'loaded');
        setImageError(false);
        onLoadComplete?.();
    }, [story.id, setLoadingState, onLoadComplete]);

    const handleImageError = useCallback(() => {
        const error = new Error(`Failed to load image: ${story.contentUrl}`);
        setLoadingState(story.id, 'error');
        setImageError(true);
        onLoadError?.(error);
    }, [story.id, story.contentUrl, setLoadingState, onLoadError]);

    const handleVideoLoad = useCallback(() => {
        setLoadingState(story.id, 'loaded');
        setVideoError(false);
        onLoadComplete?.();
    }, [story.id, setLoadingState, onLoadComplete]);

    const handleVideoError = useCallback(() => {
        const error = new Error(`Failed to load video: ${story.contentUrl}`);
        setLoadingState(story.id, 'error');
        setVideoError(true);
        onLoadError?.(error);
    }, [story.id, story.contentUrl, setLoadingState, onLoadError]);

    const renderLoadingState = () => (
        <div
            className="absolute inset-0 flex items-center justify-center bg-gray-900"
            role="status"
            aria-label="Loading story content"
        >
            <div className="flex flex-col items-center space-y-4">
                <div
                    className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"
                    aria-hidden="true"
                ></div>
                <p className="text-white text-sm">Loading...</p>
            </div>
        </div>
    );

    const renderErrorState = () => (
        <div
            className="absolute inset-0 flex items-center justify-center bg-gray-900"
            role="alert"
            aria-label={`Failed to load ${story.type} content`}
        >
            <div className="flex flex-col items-center space-y-4 text-center px-4">
                <div
                    className="w-12 h-12 rounded-full bg-red-500 flex items-center justify-center"
                    aria-hidden="true"
                >
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                </div>
                <div>
                    <p className="text-white font-medium">Content unavailable</p>
                    <p className="text-gray-300 text-sm mt-1">
                        {story.type === 'image' ? 'Image' : 'Video'} failed to load
                    </p>
                </div>
                {story.thumbnailUrl && (
                    <img
                        src={story.thumbnailUrl}
                        alt={`Thumbnail for ${story.metadata?.caption || 'story content'}`}
                        className="w-16 h-16 rounded object-cover opacity-50"
                    />
                )}
            </div>
        </div>
    );

    const renderImageContent = () => (
        <>
            <img
                ref={imageRef}
                src={story.contentUrl}
                alt={story.metadata?.caption || 'Story image content'}
                className="w-full h-full object-cover"
                onLoad={handleImageLoad}
                onError={handleImageError}
                style={{ display: imageError ? 'none' : 'block' }}
                role="img"
                aria-describedby={story.metadata?.caption ? "story-caption" : undefined}
            />
            {imageError && renderErrorState()}
        </>
    );

    const renderVideoContent = () => (
        <>
            <video
                ref={videoRef}
                src={story.contentUrl}
                className="w-full h-full object-cover"
                onLoadedData={handleVideoLoad}
                onError={handleVideoError}
                muted
                playsInline
                loop
                style={{ display: videoError ? 'none' : 'block' }}
                poster={story.thumbnailUrl}
                aria-label={story.metadata?.caption || 'Story video content'}
                aria-describedby={story.metadata?.caption ? "story-caption" : undefined}
            />
            {videoError && renderErrorState()}
        </>
    );

    return (
        <div
            className={`relative w-full h-full bg-black ${className}`}
            role="main"
            aria-label={`Story content: ${story.type}`}
        >
            {/* Loading state */}
            {loadingState === 'loading' && renderLoadingState()}

            {/* Content */}
            {loadingState === 'loaded' && (
                <>
                    {story.type === 'image' && renderImageContent()}
                    {story.type === 'video' && renderVideoContent()}
                </>
            )}

            {/* Error state */}
            {loadingState === 'error' && renderErrorState()}

            {/* Story metadata overlay */}
            {story.metadata?.caption && loadingState === 'loaded' && (
                <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/60 to-transparent">
                    <p id="story-caption" className="text-white text-sm" role="text">
                        {story.metadata.caption}
                    </p>
                </div>
            )}
        </div>
    );
}

export default StoryDisplay;