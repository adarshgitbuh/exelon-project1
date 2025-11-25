'use client';

import React, { useEffect } from 'react';
import { useAccessibility } from '../../hooks/useAccessibility';

export interface AccessibilityWrapperProps {
    children: React.ReactNode;
    isActive: boolean;
    title?: string;
    description?: string;
    onEscape?: () => void;
    onKeyboardNavigation?: (direction: 'next' | 'previous') => void;
    className?: string;
    role?: string;
    ariaLabel?: string;
}

export function AccessibilityWrapper({
    children,
    isActive,
    title = 'Story Viewer',
    description = 'Navigate through stories using arrow keys or tap gestures',
    onEscape,
    onKeyboardNavigation,
    className = '',
    role = 'dialog',
    ariaLabel = 'Story viewer modal'
}: AccessibilityWrapperProps) {
    const {
        focusTrapRef,
        announceLiveRegionRef,
        announceToScreenReader,
        setInitialFocus
    } = useAccessibility(isActive, {
        trapFocus: true,
        restoreFocus: true,
        announceChanges: true,
        enableKeyboardNavigation: true
    });

    // Handle keyboard navigation
    useEffect(() => {
        if (!isActive) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            switch (event.key) {
                case 'Escape':
                    event.preventDefault();
                    onEscape?.();
                    break;
                case 'ArrowRight':
                case ' ': // Spacebar
                    event.preventDefault();
                    onKeyboardNavigation?.('next');
                    break;
                case 'ArrowLeft':
                    event.preventDefault();
                    onKeyboardNavigation?.('previous');
                    break;
                case 'Home':
                    event.preventDefault();
                    // Could implement jump to first story
                    break;
                case 'End':
                    event.preventDefault();
                    // Could implement jump to last story
                    break;
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isActive, onEscape, onKeyboardNavigation]);

    // Set initial focus when activated
    useEffect(() => {
        if (isActive) {
            setInitialFocus('button[aria-label*="Close"]');
            announceToScreenReader(`${title} opened. ${description}`, 'assertive');
        }
    }, [isActive, setInitialFocus, announceToScreenReader, title, description]);

    // Announce when component is deactivated
    useEffect(() => {
        if (!isActive) {
            announceToScreenReader('Story viewer closed', 'polite');
        }
    }, [isActive, announceToScreenReader]);

    return (
        <div
            ref={focusTrapRef}
            className={className}
            role={role}
            aria-modal={isActive ? 'true' : 'false'}
            aria-label={ariaLabel}
            aria-describedby="story-viewer-description"
            tabIndex={-1}
        >
            {/* Hidden description for screen readers */}
            <div
                id="story-viewer-description"
                className="sr-only"
            >
                {description}
                Use arrow keys to navigate between stories, spacebar to pause/play, and escape to close.
            </div>

            {/* Live region for announcements */}
            <div
                ref={announceLiveRegionRef}
                className="sr-only"
                aria-live="polite"
                aria-atomic="true"
            />

            {children}
        </div>
    );
}

export default AccessibilityWrapper;