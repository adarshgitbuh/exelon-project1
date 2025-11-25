'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useResponsive } from '../../hooks/useResponsive';

export interface OrientationHandlerProps {
    children: React.ReactNode;
    onOrientationChange?: (orientation: 'portrait' | 'landscape') => void;
    showOrientationMessage?: boolean;
    className?: string;
}

export function OrientationHandler({
    children,
    onOrientationChange,
    showOrientationMessage = false,
    className = ''
}: OrientationHandlerProps) {
    const responsive = useResponsive();
    const [showMessage, setShowMessage] = useState(false);
    const [previousOrientation, setPreviousOrientation] = useState<'portrait' | 'landscape' | null>(null);

    // Handle orientation changes
    useEffect(() => {
        const currentOrientation = responsive.isLandscape ? 'landscape' : 'portrait';

        if (previousOrientation && previousOrientation !== currentOrientation) {
            // Orientation changed
            onOrientationChange?.(currentOrientation);

            if (showOrientationMessage && responsive.isMobile) {
                setShowMessage(true);
                // Hide message after 2 seconds
                const timer = setTimeout(() => setShowMessage(false), 2000);
                return () => clearTimeout(timer);
            }
        }

        setPreviousOrientation(currentOrientation);
    }, [responsive.isLandscape, responsive.isMobile, previousOrientation, onOrientationChange, showOrientationMessage]);

    // Generate orientation-specific classes
    const getOrientationClasses = useCallback(() => {
        const classes = ['relative', 'w-full', 'h-full'];

        if (responsive.isMobile) {
            if (responsive.isLandscape) {
                classes.push('landscape-mobile');
            } else {
                classes.push('portrait-mobile');
            }
        } else if (responsive.isTablet) {
            if (responsive.isLandscape) {
                classes.push('landscape-tablet');
            } else {
                classes.push('portrait-tablet');
            }
        } else {
            classes.push('desktop');
        }

        return classes.join(' ');
    }, [responsive.isMobile, responsive.isTablet, responsive.isLandscape]);

    return (
        <div
            className={`${getOrientationClasses()} ${className}`}
            data-orientation={responsive.isLandscape ? 'landscape' : 'portrait'}
            data-device={responsive.isMobile ? 'mobile' : responsive.isTablet ? 'tablet' : 'desktop'}
        >
            {children}

            {/* Orientation change message */}
            {showMessage && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 pointer-events-none">
                    <div className="bg-white bg-opacity-90 rounded-lg px-6 py-4 mx-4 text-center">
                        <div className="text-gray-800 font-medium">
                            {responsive.isLandscape ? 'Landscape Mode' : 'Portrait Mode'}
                        </div>
                        <div className="text-gray-600 text-sm mt-1">
                            Layout adapted for {responsive.isLandscape ? 'landscape' : 'portrait'} viewing
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default OrientationHandler;