'use client';

import { useEffect, useCallback, useRef } from 'react';

export interface AccessibilityConfig {
    trapFocus?: boolean;
    restoreFocus?: boolean;
    announceChanges?: boolean;
    enableKeyboardNavigation?: boolean;
}

export interface AccessibilityHookReturn {
    focusTrapRef: React.RefObject<HTMLDivElement | null>;
    announceLiveRegionRef: React.RefObject<HTMLDivElement | null>;
    announceToScreenReader: (message: string, priority?: 'polite' | 'assertive') => void;
    setInitialFocus: (selector?: string) => void;
}

const defaultConfig: Required<AccessibilityConfig> = {
    trapFocus: true,
    restoreFocus: true,
    announceChanges: true,
    enableKeyboardNavigation: true
};

export function useAccessibility(
    isActive: boolean,
    config: AccessibilityConfig = {}
): AccessibilityHookReturn {
    const finalConfig = { ...defaultConfig, ...config };
    const focusTrapRef = useRef<HTMLDivElement | null>(null);
    const announceLiveRegionRef = useRef<HTMLDivElement | null>(null);
    const previousActiveElementRef = useRef<Element | null>(null);

    // Store the previously focused element when component becomes active
    useEffect(() => {
        if (isActive && finalConfig.restoreFocus) {
            previousActiveElementRef.current = document.activeElement;
        }
    }, [isActive, finalConfig.restoreFocus]);

    // Focus trap implementation
    useEffect(() => {
        if (!isActive || !finalConfig.trapFocus || !focusTrapRef.current) return;

        const trapContainer = focusTrapRef.current;

        const getFocusableElements = (): HTMLElement[] => {
            const focusableSelectors = [
                'button:not([disabled])',
                'input:not([disabled])',
                'select:not([disabled])',
                'textarea:not([disabled])',
                'a[href]',
                '[tabindex]:not([tabindex="-1"])',
                '[contenteditable="true"]'
            ].join(', ');

            return Array.from(trapContainer.querySelectorAll(focusableSelectors));
        };

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key !== 'Tab') return;

            const focusableElements = getFocusableElements();
            if (focusableElements.length === 0) return;

            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];

            if (event.shiftKey) {
                // Shift + Tab (backward)
                if (document.activeElement === firstElement) {
                    event.preventDefault();
                    lastElement.focus();
                }
            } else {
                // Tab (forward)
                if (document.activeElement === lastElement) {
                    event.preventDefault();
                    firstElement.focus();
                }
            }
        };

        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isActive, finalConfig.trapFocus]);

    // Restore focus when component becomes inactive
    useEffect(() => {
        return () => {
            if (finalConfig.restoreFocus && previousActiveElementRef.current) {
                (previousActiveElementRef.current as HTMLElement).focus?.();
            }
        };
    }, [finalConfig.restoreFocus]);

    // Announce to screen reader
    const announceToScreenReader = useCallback((
        message: string,
        priority: 'polite' | 'assertive' = 'polite'
    ) => {
        if (!finalConfig.announceChanges || !announceLiveRegionRef.current) return;

        const liveRegion = announceLiveRegionRef.current;
        liveRegion.setAttribute('aria-live', priority);
        liveRegion.textContent = message;

        // Clear the message after a short delay to allow for re-announcements
        setTimeout(() => {
            liveRegion.textContent = '';
        }, 1000);
    }, [finalConfig.announceChanges]);

    // Set initial focus
    const setInitialFocus = useCallback((selector?: string) => {
        if (!focusTrapRef.current) return;

        const targetElement = selector
            ? focusTrapRef.current.querySelector(selector) as HTMLElement
            : focusTrapRef.current.querySelector('button, input, select, textarea, a[href], [tabindex]:not([tabindex="-1"])') as HTMLElement;

        if (targetElement) {
            // Small delay to ensure element is rendered
            setTimeout(() => targetElement.focus(), 100);
        }
    }, []);

    return {
        focusTrapRef,
        announceLiveRegionRef,
        announceToScreenReader,
        setInitialFocus
    };
}

export default useAccessibility;