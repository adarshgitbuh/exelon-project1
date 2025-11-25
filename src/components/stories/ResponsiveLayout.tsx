'use client';

import React, { useEffect, useState, useCallback } from 'react';

export interface ResponsiveLayoutProps {
    children: React.ReactNode;
    className?: string;
}

export interface ViewportInfo {
    width: number;
    height: number;
    orientation: 'portrait' | 'landscape';
    deviceType: 'mobile' | 'tablet' | 'desktop';
}

export function ResponsiveLayout({ children, className = '' }: ResponsiveLayoutProps) {
    const [viewport, setViewport] = useState<ViewportInfo>({
        width: 0,
        height: 0,
        orientation: 'portrait',
        deviceType: 'mobile'
    });

    const getDeviceType = useCallback((width: number): ViewportInfo['deviceType'] => {
        if (width < 768) return 'mobile';
        if (width < 1024) return 'tablet';
        return 'desktop';
    }, []);

    const getOrientation = useCallback((width: number, height: number): ViewportInfo['orientation'] => {
        return width > height ? 'landscape' : 'portrait';
    }, []);

    const updateViewport = useCallback(() => {
        const width = window.innerWidth;
        const height = window.innerHeight;
        const orientation = getOrientation(width, height);
        const deviceType = getDeviceType(width);

        setViewport({
            width,
            height,
            orientation,
            deviceType
        });
    }, [getDeviceType, getOrientation]);

    useEffect(() => {
        // Initialize viewport on mount
        updateViewport();

        // Handle resize and orientation change
        const handleResize = () => {
            updateViewport();
        };

        const handleOrientationChange = () => {
            // Small delay to ensure viewport dimensions are updated
            setTimeout(updateViewport, 100);
        };

        window.addEventListener('resize', handleResize);
        window.addEventListener('orientationchange', handleOrientationChange);

        return () => {
            window.removeEventListener('resize', handleResize);
            window.removeEventListener('orientationchange', handleOrientationChange);
        };
    }, [updateViewport]);

    // Generate responsive classes based on viewport
    const getResponsiveClasses = () => {
        const baseClasses = 'transition-all duration-300 ease-in-out';

        switch (viewport.deviceType) {
            case 'mobile':
                return `${baseClasses} ${viewport.orientation === 'landscape'
                    ? 'w-full h-full'
                    : 'w-full h-full'
                    }`;
            case 'tablet':
                return `${baseClasses} ${viewport.orientation === 'landscape'
                    ? 'w-full max-w-2xl h-full max-h-[70vh] mx-auto'
                    : 'w-full max-w-md h-full max-h-[80vh] mx-auto'
                    }`;
            case 'desktop':
                return `${baseClasses} w-auto h-auto max-w-md max-h-[85vh] aspect-[9/16] mx-auto`;
            default:
                return baseClasses;
        }
    };

    return (
        <div
            className={`${getResponsiveClasses()} ${className}`}
            data-device-type={viewport.deviceType}
            data-orientation={viewport.orientation}
            style={{
                '--viewport-width': `${viewport.width}px`,
                '--viewport-height': `${viewport.height}px`
            } as React.CSSProperties}
        >
            {children}
        </div>
    );
}

export default ResponsiveLayout;