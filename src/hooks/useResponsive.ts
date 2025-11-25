'use client';

import { useState, useEffect, useCallback } from 'react';

export interface ResponsiveState {
    width: number;
    height: number;
    isMobile: boolean;
    isTablet: boolean;
    isDesktop: boolean;
    isLandscape: boolean;
    isPortrait: boolean;
    aspectRatio: number;
    devicePixelRatio: number;
}

export interface ResponsiveConfig {
    mobileBreakpoint?: number;
    tabletBreakpoint?: number;
    debounceMs?: number;
}

const defaultConfig: Required<ResponsiveConfig> = {
    mobileBreakpoint: 768,
    tabletBreakpoint: 1024,
    debounceMs: 100
};

export function useResponsive(config: ResponsiveConfig = {}): ResponsiveState {
    const finalConfig = { ...defaultConfig, ...config };

    const [state, setState] = useState<ResponsiveState>(() => {
        // Initialize with safe defaults for SSR
        if (typeof window === 'undefined') {
            return {
                width: 0,
                height: 0,
                isMobile: false,
                isTablet: false,
                isDesktop: true,
                isLandscape: false,
                isPortrait: true,
                aspectRatio: 9 / 16,
                devicePixelRatio: 1
            };
        }

        const width = window.innerWidth;
        const height = window.innerHeight;
        const isMobile = width < finalConfig.mobileBreakpoint;
        const isTablet = width >= finalConfig.mobileBreakpoint && width < finalConfig.tabletBreakpoint;
        const isDesktop = width >= finalConfig.tabletBreakpoint;
        const isLandscape = width > height;

        return {
            width,
            height,
            isMobile,
            isTablet,
            isDesktop,
            isLandscape,
            isPortrait: !isLandscape,
            aspectRatio: width / height,
            devicePixelRatio: window.devicePixelRatio || 1
        };
    });

    const updateState = useCallback(() => {
        if (typeof window === 'undefined') return;

        const width = window.innerWidth;
        const height = window.innerHeight;
        const isMobile = width < finalConfig.mobileBreakpoint;
        const isTablet = width >= finalConfig.mobileBreakpoint && width < finalConfig.tabletBreakpoint;
        const isDesktop = width >= finalConfig.tabletBreakpoint;
        const isLandscape = width > height;

        setState({
            width,
            height,
            isMobile,
            isTablet,
            isDesktop,
            isLandscape,
            isPortrait: !isLandscape,
            aspectRatio: width / height,
            devicePixelRatio: window.devicePixelRatio || 1
        });
    }, [finalConfig.mobileBreakpoint, finalConfig.tabletBreakpoint]);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        // Update state on mount
        updateState();

        let timeoutId: NodeJS.Timeout;

        const debouncedUpdate = () => {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(updateState, finalConfig.debounceMs);
        };

        const handleOrientationChange = () => {
            // Orientation change needs a longer delay to ensure viewport is updated
            clearTimeout(timeoutId);
            timeoutId = setTimeout(updateState, finalConfig.debounceMs + 50);
        };

        // Add event listeners
        window.addEventListener('resize', debouncedUpdate);
        window.addEventListener('orientationchange', handleOrientationChange);

        // Cleanup
        return () => {
            clearTimeout(timeoutId);
            window.removeEventListener('resize', debouncedUpdate);
            window.removeEventListener('orientationchange', handleOrientationChange);
        };
    }, [updateState, finalConfig.debounceMs]);

    return state;
}

export default useResponsive;