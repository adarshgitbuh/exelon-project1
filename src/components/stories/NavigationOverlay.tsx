'use client';

import React, { useCallback, useRef, useState, useEffect } from 'react';
import { useStoryContext } from '../../contexts/StoryContext';
import {
    GestureRecognizer,
    createStoryGestureRecognizer,
    SwipeConfig,
    isTouchSupported,
    getTouchCoordinates,
    preventTouchDefaults
} from '../../utils/gestureRecognition';

export interface NavigationOverlayProps {
    className?: string;
    onNavigateNext?: () => void;
    onNavigatePrevious?: () => void;
    onPause?: () => void;
    disabled?: boolean;
    swipeConfig?: Partial<SwipeConfig>;
    enableMomentum?: boolean;
}

export function NavigationOverlay({
    className = '',
    onNavigateNext,
    onNavigatePrevious,
    onPause,
    disabled = false,
    swipeConfig,
    enableMomentum = true
}: NavigationOverlayProps) {
    const { navigateNext, navigatePrevious, setPlaying, state } = useStoryContext();
    const overlayRef = useRef<HTMLDivElement>(null);
    const gestureRecognizerRef = useRef<GestureRecognizer | null>(null);
    const [showFeedback, setShowFeedback] = useState<'left' | 'right' | null>(null);
    const feedbackTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const [touchSupported] = useState(() => isTouchSupported());

    // Initialize gesture recognizer
    useEffect(() => {
        gestureRecognizerRef.current = createStoryGestureRecognizer(swipeConfig);
    }, [swipeConfig]);

    // Handle navigation with visual feedback and momentum
    const handleNavigateNext = useCallback((momentum?: number) => {
        if (disabled) return;

        // Show visual feedback with intensity based on momentum
        setShowFeedback('right');
        if (feedbackTimeoutRef.current) {
            clearTimeout(feedbackTimeoutRef.current);
        }

        // Adjust feedback duration based on momentum if enabled
        const feedbackDuration = enableMomentum && momentum ? Math.min(300, 150 + momentum * 10) : 200;
        feedbackTimeoutRef.current = setTimeout(() => setShowFeedback(null), feedbackDuration);

        // Execute navigation
        if (onNavigateNext) {
            onNavigateNext();
        } else {
            navigateNext();
        }
    }, [disabled, onNavigateNext, navigateNext, enableMomentum]);

    const handleNavigatePrevious = useCallback((momentum?: number) => {
        if (disabled) return;

        // Show visual feedback with intensity based on momentum
        setShowFeedback('left');
        if (feedbackTimeoutRef.current) {
            clearTimeout(feedbackTimeoutRef.current);
        }

        // Adjust feedback duration based on momentum if enabled
        const feedbackDuration = enableMomentum && momentum ? Math.min(300, 150 + momentum * 10) : 200;
        feedbackTimeoutRef.current = setTimeout(() => setShowFeedback(null), feedbackDuration);

        // Execute navigation
        if (onNavigatePrevious) {
            onNavigatePrevious();
        } else {
            navigatePrevious();
        }
    }, [disabled, onNavigatePrevious, navigatePrevious, enableMomentum]);

    const handlePause = useCallback(() => {
        if (disabled) return;

        if (onPause) {
            onPause();
        } else {
            // Toggle playing state
            setPlaying(!state.isPlaying);
        }
    }, [disabled, onPause, setPlaying, state.isPlaying]);

    // Handle tap/click events
    const handleClick = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
        if (disabled) return;

        const rect = event.currentTarget.getBoundingClientRect();
        const clickX = event.clientX - rect.left;
        const width = rect.width;

        // Define tap zones: left 30%, center 40%, right 30%
        const leftZoneEnd = width * 0.3;
        const rightZoneStart = width * 0.7;

        if (clickX < leftZoneEnd) {
            // Left tap zone - navigate previous
            handleNavigatePrevious();
        } else if (clickX > rightZoneStart) {
            // Right tap zone - navigate next
            handleNavigateNext();
        } else {
            // Center tap zone - pause/play
            handlePause();
        }
    }, [disabled, handleNavigateNext, handleNavigatePrevious, handlePause]);

    // Enhanced touch event handlers using gesture recognition
    const handleTouchStart = useCallback((event: React.TouchEvent<HTMLDivElement>) => {
        if (disabled || !gestureRecognizerRef.current) return;

        // Prevent default behaviors that might interfere
        preventTouchDefaults(event.nativeEvent);

        const coordinates = getTouchCoordinates(event.nativeEvent);
        if (coordinates) {
            gestureRecognizerRef.current.startGesture(coordinates.x, coordinates.y);
        }
    }, [disabled]);

    const handleTouchMove = useCallback((event: React.TouchEvent<HTMLDivElement>) => {
        if (disabled || !gestureRecognizerRef.current) return;

        // Prevent default behaviors
        preventTouchDefaults(event.nativeEvent);

        const coordinates = getTouchCoordinates(event.nativeEvent);
        if (coordinates) {
            gestureRecognizerRef.current.updateGesture(coordinates.x, coordinates.y);
        }
    }, [disabled]);

    const handleTouchEnd = useCallback((event: React.TouchEvent<HTMLDivElement>) => {
        if (disabled || !gestureRecognizerRef.current) return;

        const swipeResult = gestureRecognizerRef.current.endGesture();

        if (swipeResult.isSwipe) {
            // Prevent the click event from firing for swipes
            event.preventDefault();

            if (swipeResult.direction === 'left') {
                // Swipe left - navigate next (with momentum if enabled)
                const momentum = enableMomentum ? swipeResult.momentum : undefined;
                handleNavigateNext(momentum);
            } else if (swipeResult.direction === 'right') {
                // Swipe right - navigate previous (with momentum if enabled)
                const momentum = enableMomentum ? swipeResult.momentum : undefined;
                handleNavigatePrevious(momentum);
            }
        } else {
            // Not a swipe, fallback to tap navigation
            // The click event will handle this unless touch events are the only input method
            if (touchSupported && !('onmousedown' in window)) {
                // Touch-only device, handle tap here
                const rect = event.currentTarget.getBoundingClientRect();
                const touch = event.changedTouches[0];
                const tapX = touch.clientX - rect.left;
                const width = rect.width;

                // Define tap zones: left 30%, center 40%, right 30%
                const leftZoneEnd = width * 0.3;
                const rightZoneStart = width * 0.7;

                if (tapX < leftZoneEnd) {
                    handleNavigatePrevious();
                } else if (tapX > rightZoneStart) {
                    handleNavigateNext();
                } else {
                    handlePause();
                }
            }
        }
    }, [disabled, enableMomentum, handleNavigateNext, handleNavigatePrevious, handlePause, touchSupported]);

    // Cleanup timeout on unmount
    useEffect(() => {
        return () => {
            if (feedbackTimeoutRef.current) {
                clearTimeout(feedbackTimeoutRef.current);
            }
        };
    }, []);

    return (
        <div
            ref={overlayRef}
            className={`absolute inset-0 z-20 cursor-pointer select-none ${className}`}
            onClick={handleClick}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            role="button"
            tabIndex={0}
            aria-label="Story navigation overlay. Tap left to go back, tap right to go forward, tap center to pause"
            aria-describedby="navigation-instructions"
        >
            {/* Hidden instructions for screen readers */}
            <div id="navigation-instructions" className="sr-only">
                Use left and right arrow keys to navigate between stories. Press spacebar to pause or play. Press escape to close the story viewer.
            </div>

            {/* Visual feedback overlays */}
            {showFeedback && (
                <div
                    className={`absolute inset-0 pointer-events-none transition-opacity duration-200 ${showFeedback === 'left'
                        ? 'bg-gradient-to-r from-white/20 to-transparent'
                        : 'bg-gradient-to-l from-white/20 to-transparent'
                        }`}
                />
            )}

            {/* Invisible tap zones for debugging (only visible in development) */}
            {process.env.NODE_ENV === 'development' && (
                <>
                    {/* Left tap zone */}
                    <div
                        className="absolute left-0 top-0 bottom-0 w-[30%] bg-red-500/10 border-r border-red-500/30"
                        aria-hidden="true"
                    />
                    {/* Center tap zone */}
                    <div
                        className="absolute left-[30%] top-0 bottom-0 w-[40%] bg-blue-500/10 border-x border-blue-500/30"
                        aria-hidden="true"
                    />
                    {/* Right tap zone */}
                    <div
                        className="absolute right-0 top-0 bottom-0 w-[30%] bg-green-500/10 border-l border-green-500/30"
                        aria-hidden="true"
                    />
                </>
            )}
        </div>
    );
}

export default NavigationOverlay;