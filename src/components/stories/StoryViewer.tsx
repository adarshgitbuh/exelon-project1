'use client';

import React, { useEffect, useCallback, useState } from 'react';
import { useStoryContext } from '../../contexts/StoryContext';
import { StoryCollection } from '../../types/stories';
import { ProgressBar } from './ProgressBar';
import { NavigationOverlay } from './NavigationOverlay';
import { ResponsiveContainer } from './ResponsiveContainer';
import { OrientationHandler } from './OrientationHandler';
import { AccessibilityWrapper } from './AccessibilityWrapper';
import { StoryDisplay } from './StoryDisplay';
import { ViewersList } from './ViewersList';
import { ViewCountDisplay } from './ViewCountDisplay';
import { ErrorBoundary } from './ErrorBoundary';
import { LoadingSpinner, StorySkeleton } from './LoadingSpinner';
import { useResponsive } from '../../hooks/useResponsive';
import { useViewTracking } from '../../hooks/useViewTracking';
import { viewTrackingService } from '../../services/stories';

export interface StoryViewerProps {
    collections: StoryCollection[];
    isOpen: boolean;
    onClose: () => void;
    startPosition?: {
        collectionId: string;
        storyId: string;
    };
    className?: string;
}

export function StoryViewer({
    collections,
    isOpen,
    onClose,
    startPosition,
    className = ''
}: StoryViewerProps) {
    const { state, openViewer, closeViewer, navigateNext, navigatePrevious, setLoadingState } = useStoryContext();
    const responsive = useResponsive();
    const { recordView, getViewers, getViewCount } = useViewTracking({
        viewerId: 'current-user', // In real app, get from auth context
        viewerUsername: 'current-user',
        viewerAvatarUrl: '/images/default-avatar.svg',
        autoRecord: false // We'll manually record views
    });

    // Local state for UI management
    const [showViewersList, setShowViewersList] = useState(false);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const [contentError, setContentError] = useState<string | null>(null);

    // Initialize the viewer when opened
    useEffect(() => {
        if (isOpen && collections.length > 0) {
            openViewer(collections, startPosition);
        }
    }, [isOpen, collections, startPosition, openViewer]);

    // Handle keyboard navigation
    const handleKeyDown = useCallback((event: KeyboardEvent) => {
        if (!isOpen) return;

        switch (event.key) {
            case 'ArrowRight':
            case ' ': // Spacebar
                event.preventDefault();
                navigateNext();
                break;
            case 'ArrowLeft':
                event.preventDefault();
                navigatePrevious();
                break;
            case 'Escape':
                event.preventDefault();
                handleClose();
                break;
        }
    }, [isOpen, navigateNext, navigatePrevious]);

    // Set up keyboard event listeners
    useEffect(() => {
        if (isOpen) {
            document.addEventListener('keydown', handleKeyDown);
            // Prevent body scroll when viewer is open
            document.body.style.overflow = 'hidden';
        } else {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = '';
        }

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = '';
        };
    }, [isOpen, handleKeyDown]);

    // Get current story and collection
    const currentCollection = state.collections[state.currentCollectionIndex];
    const currentStory = currentCollection?.stories[state.currentStoryIndex];

    // Handle story view tracking
    useEffect(() => {
        if (currentStory && state.isViewerOpen && state.isPlaying) {
            // Record view after a short delay to ensure the story is actually being viewed
            const viewTimer = setTimeout(() => {
                recordView(currentStory.id); // User info is already provided in hook options
            }, 1000);

            return () => clearTimeout(viewTimer);
        }
    }, [currentStory?.id, state.isViewerOpen, state.isPlaying, recordView]);

    // Handle smooth transitions between stories
    const handleNavigation = useCallback(async (direction: 'next' | 'previous') => {
        if (isTransitioning) return;

        setIsTransitioning(true);
        setContentError(null);

        try {
            // Add a small delay for smooth transition
            await new Promise(resolve => setTimeout(resolve, 150));

            if (direction === 'next') {
                navigateNext();
            } else {
                navigatePrevious();
            }
        } catch (error) {
            console.error('Navigation error:', error);
            setContentError('Failed to navigate to story');
        } finally {
            setIsTransitioning(false);
        }
    }, [isTransitioning, navigateNext, navigatePrevious]);

    // Handle content loading
    const handleContentLoad = useCallback(() => {
        if (currentStory) {
            setLoadingState(currentStory.id, 'loaded');
        }
        setContentError(null);
    }, [currentStory, setLoadingState]);

    const handleContentError = useCallback((error: Error) => {
        console.error('Content loading error:', error);
        setContentError(error.message);
        if (currentStory) {
            setLoadingState(currentStory.id, 'error');
        }
    }, [currentStory, setLoadingState]);

    const handleClose = useCallback(() => {
        setShowViewersList(false);
        setIsTransitioning(false);
        setContentError(null);
        closeViewer();
        onClose();
    }, [closeViewer, onClose]);

    // Handle clicks on the backdrop to close viewer
    const handleBackdropClick = useCallback((event: React.MouseEvent) => {
        if (event.target === event.currentTarget) {
            handleClose();
        }
    }, [handleClose]);

    // Handle viewers list toggle
    const handleViewersToggle = useCallback(() => {
        setShowViewersList(!showViewersList);
    }, [showViewersList]);

    if (!isOpen || !state.isViewerOpen) {
        return null;
    }

    return (
        <AccessibilityWrapper
            isActive={isOpen && state.isViewerOpen}
            title="Instagram Stories Viewer"
            description="View and navigate through story collections"
            onEscape={handleClose}
            onKeyboardNavigation={(direction) => {
                if (direction === 'next') {
                    navigateNext();
                } else {
                    navigatePrevious();
                }
            }}
            ariaLabel="Story viewer modal"
        >
            <ResponsiveContainer
                className={className}
                fullScreenOnMobile={true}
                centerOnDesktop={true}
                adaptToOrientation={true}
            >
                <OrientationHandler
                    showOrientationMessage={responsive.isMobile}
                    onOrientationChange={(orientation) => {
                        // Handle any orientation-specific logic here
                        console.log('Orientation changed to:', orientation);
                    }}
                >
                    <div
                        className="relative w-full h-full bg-black overflow-hidden"
                        onClick={handleBackdropClick}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Story viewer"
                        style={{
                            borderRadius: responsive.isDesktop ? '0.5rem' : '0'
                        }}
                    >
                        {/* Close button - responsive positioning */}
                        <button
                            onClick={handleClose}
                            className={`absolute z-50 text-white hover:text-gray-300 transition-colors ${responsive.isMobile
                                ? 'top-4 right-4'
                                : responsive.isTablet
                                    ? 'top-3 right-3'
                                    : 'top-2 right-2'
                                }`}
                            aria-label="Close story viewer"
                        >
                            <svg
                                className={`fill-none stroke-current ${responsive.isMobile ? 'w-6 h-6' : 'w-8 h-8'
                                    }`}
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M6 18L18 6M6 6l12 12"
                                />
                            </svg>
                        </button>

                        {/* Story content area - responsive layout */}
                        <div className="relative w-full h-full flex flex-col">
                            {/* Progress indicators - responsive spacing */}
                            <div className={`absolute top-0 left-0 right-0 z-40 ${responsive.isMobile
                                ? 'p-4'
                                : responsive.isTablet
                                    ? 'p-3'
                                    : 'p-4'
                                }`}>
                                {state.collections[state.currentCollectionIndex] && (
                                    <ProgressBar
                                        collection={state.collections[state.currentCollectionIndex]}
                                        currentStoryIndex={state.currentStoryIndex}
                                        isPlaying={state.isPlaying}
                                        className={responsive.isMobile ? 'mb-4' : 'mb-3'}
                                    />
                                )}
                            </div>

                            {/* Story display area - full responsive */}
                            <div className="flex-1 relative">
                                <ErrorBoundary
                                    fallback={
                                        <div className="w-full h-full flex items-center justify-center bg-gray-900">
                                            <div className="text-center text-white">
                                                <p className="mb-4">Failed to load story content</p>
                                                <button
                                                    onClick={() => window.location.reload()}
                                                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                                                >
                                                    Reload
                                                </button>
                                            </div>
                                        </div>
                                    }
                                    resetKeys={[currentStory?.id]}
                                    onError={(error) => {
                                        console.error('Story content error:', error);
                                        setContentError(error.message);
                                    }}
                                >
                                    {currentStory ? (
                                        <>
                                            {/* Loading overlay */}
                                            {(isTransitioning || state.loadingStates[currentStory.id] === 'loading') && (
                                                <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/50">
                                                    <LoadingSpinner
                                                        size="large"
                                                        color="white"
                                                        message="Loading story..."
                                                    />
                                                </div>
                                            )}

                                            {/* Story content */}
                                            <StoryDisplay
                                                story={currentStory}
                                                isActive={state.isPlaying && !isTransitioning}
                                                onLoadComplete={handleContentLoad}
                                                onLoadError={handleContentError}
                                                className="w-full h-full"
                                            />

                                            {/* Content error overlay */}
                                            {contentError && (
                                                <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/80">
                                                    <div className="text-center text-white p-6">
                                                        <p className="mb-4">{contentError}</p>
                                                        <div className="space-x-3">
                                                            <button
                                                                onClick={() => {
                                                                    setContentError(null);
                                                                    handleContentLoad();
                                                                }}
                                                                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                                                            >
                                                                Retry
                                                            </button>
                                                            <button
                                                                onClick={() => handleNavigation('next')}
                                                                className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
                                                            >
                                                                Skip
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        <StorySkeleton className="w-full h-full" />
                                    )}
                                </ErrorBoundary>
                            </div>

                            {/* Navigation overlay - responsive touch zones */}
                            <NavigationOverlay
                                className="z-30"
                                swipeConfig={{
                                    minDistance: responsive.isMobile ? 50 : 75,
                                    maxTime: responsive.isMobile ? 300 : 250
                                }}
                                onNavigateNext={() => handleNavigation('next')}
                                onNavigatePrevious={() => handleNavigation('previous')}
                                disabled={isTransitioning}
                            />

                            {/* Story metadata and viewers info - responsive spacing */}
                            <div className={`absolute bottom-0 left-0 right-0 z-40 bg-gradient-to-t from-black/60 to-transparent ${responsive.isMobile
                                ? 'p-4'
                                : responsive.isTablet
                                    ? 'p-3'
                                    : 'p-4'
                                }`}>
                                {currentStory && currentCollection && (
                                    <div className="flex items-end justify-between">
                                        {/* Creator info and story metadata */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center space-x-3 mb-2">
                                                <img
                                                    src={currentCollection.creator.avatarUrl}
                                                    alt={`${currentCollection.creator.displayName}'s profile`}
                                                    className="w-8 h-8 rounded-full border-2 border-white"
                                                    onError={(e) => {
                                                        const target = e.target as HTMLImageElement;
                                                        target.src = 'https://via.placeholder.com/32x32/6B7280/FFFFFF?text=' + currentCollection.creator.displayName.charAt(0);
                                                    }}
                                                />
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center space-x-1">
                                                        <span className="text-white font-medium text-sm truncate">
                                                            {currentCollection.creator.displayName}
                                                        </span>
                                                        {currentCollection.creator.isVerified && (
                                                            <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                                                                <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                                            </svg>
                                                        )}
                                                    </div>
                                                    <div className="text-gray-300 text-xs">
                                                        {new Date(currentStory.createdAt).toLocaleDateString()}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Story caption */}
                                            {currentStory.metadata?.caption && (
                                                <p className="text-white text-sm mb-2 line-clamp-2">
                                                    {currentStory.metadata.caption}
                                                </p>
                                            )}

                                            {/* Story location */}
                                            {currentStory.metadata?.location && (
                                                <div className="flex items-center text-gray-300 text-xs mb-2">
                                                    <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                                                    </svg>
                                                    {currentStory.metadata.location}
                                                </div>
                                            )}
                                        </div>

                                        {/* View count and viewers */}
                                        <div className="flex flex-col items-end space-y-2">
                                            <ViewCountDisplay
                                                viewCount={getViewCount(currentStory.id)}
                                                recentViewers={getViewers(currentStory.id)}
                                                size={responsive.isMobile ? 'small' : 'medium'}
                                                onClick={handleViewersToggle}
                                                className="text-white"
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Viewers list modal */}
                            {showViewersList && currentStory && (
                                <div className="absolute inset-0 z-50 flex items-end justify-center p-4">
                                    <div className="w-full max-w-md">
                                        <ErrorBoundary
                                            fallback={
                                                <div className="bg-white rounded-lg p-4 text-center">
                                                    <p className="text-gray-600">Failed to load viewers list</p>
                                                    <button
                                                        onClick={() => setShowViewersList(false)}
                                                        className="mt-2 px-4 py-2 bg-gray-600 text-white rounded"
                                                    >
                                                        Close
                                                    </button>
                                                </div>
                                            }
                                        >
                                            <ViewersList
                                                viewers={getViewers(currentStory.id)}
                                                className="max-h-80 overflow-hidden"
                                            />
                                            <button
                                                onClick={() => setShowViewersList(false)}
                                                className="w-full mt-2 px-4 py-2 bg-gray-600 text-white rounded-b-lg hover:bg-gray-700"
                                            >
                                                Close
                                            </button>
                                        </ErrorBoundary>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </OrientationHandler>
            </ResponsiveContainer>
        </AccessibilityWrapper>
    );
}

export default StoryViewer;