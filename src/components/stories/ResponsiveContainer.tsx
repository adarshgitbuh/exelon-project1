'use client';

import React, { useEffect, useState } from 'react';

export interface ResponsiveContainerProps {
    children: React.ReactNode;
    className?: string;
    fullScreenOnMobile?: boolean;
    centerOnDesktop?: boolean;
    adaptToOrientation?: boolean;
}

export interface BreakpointInfo {
    isMobile: boolean;
    isTablet: boolean;
    isDesktop: boolean;
    isLandscape: boolean;
    isPortrait: boolean;
    width: number;
    height: number;
}

export function ResponsiveContainer({
    children,
    className = '',
    fullScreenOnMobile = true,
    centerOnDesktop = true,
    adaptToOrientation = true
}: ResponsiveContainerProps) {
    const [breakpoint, setBreakpoint] = useState<BreakpointInfo>({
        isMobile: false,
        isTablet: false,
        isDesktop: false,
        isLandscape: false,
        isPortrait: true,
        width: 0,
        height: 0
    });

    useEffect(() => {
        const updateBreakpoint = () => {
            const width = window.innerWidth;
            const height = window.innerHeight;
            const isLandscape = width > height;

            setBreakpoint({
                isMobile: width < 768,
                isTablet: width >= 768 && width < 1024,
                isDesktop: width >= 1024,
                isLandscape,
                isPortrait: !isLandscape,
                width,
                height
            });
        };

        // Initial update
        updateBreakpoint();

        // Listen for resize and orientation changes
        window.addEventListener('resize', updateBreakpoint);
        window.addEventListener('orientationchange', () => {
            // Delay to ensure viewport is updated after orientation change
            setTimeout(updateBreakpoint, 150);
        });

        return () => {
            window.removeEventListener('resize', updateBreakpoint);
            window.removeEventListener('orientationchange', updateBreakpoint);
        };
    }, []);

    // Generate container classes based on breakpoint and props
    const getContainerClasses = () => {
        const classes = ['relative', 'transition-all', 'duration-300', 'ease-in-out'];

        if (breakpoint.isMobile) {
            if (fullScreenOnMobile) {
                classes.push('w-full', 'h-full');
                if (adaptToOrientation && breakpoint.isLandscape) {
                    classes.push('flex', 'items-center', 'justify-center');
                }
            } else {
                classes.push('w-full', 'max-w-sm', 'mx-auto');
                if (breakpoint.isLandscape) {
                    classes.push('h-full', 'max-h-[70vh]');
                } else {
                    classes.push('h-full', 'max-h-[90vh]');
                }
            }
        } else if (breakpoint.isTablet) {
            if (breakpoint.isLandscape) {
                classes.push('w-full', 'max-w-2xl', 'h-full', 'max-h-[75vh]');
            } else {
                classes.push('w-full', 'max-w-lg', 'h-full', 'max-h-[85vh]');
            }
            if (centerOnDesktop) {
                classes.push('mx-auto');
            }
        } else if (breakpoint.isDesktop) {
            classes.push('w-auto', 'h-auto', 'max-w-md', 'max-h-[85vh]');
            if (adaptToOrientation) {
                classes.push('aspect-[9/16]');
            }
            if (centerOnDesktop) {
                classes.push('mx-auto');
            }
        }

        return classes.join(' ');
    };

    // Generate backdrop classes for modal-like behavior
    const getBackdropClasses = () => {
        if (breakpoint.isMobile && fullScreenOnMobile) {
            return 'fixed inset-0 bg-black';
        }
        return 'fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center';
    };

    return (
        <div className={getBackdropClasses()}>
            <div
                className={`${getContainerClasses()} ${className}`}
                data-breakpoint={breakpoint.isMobile ? 'mobile' : breakpoint.isTablet ? 'tablet' : 'desktop'}
                data-orientation={breakpoint.isLandscape ? 'landscape' : 'portrait'}
            >
                {children}
            </div>
        </div>
    );
}

export default ResponsiveContainer;