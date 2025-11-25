/**
 * Example usage of NavigationOverlay component
 * This file demonstrates different configurations and use cases
 */

import React from 'react';
import { NavigationOverlay } from './NavigationOverlay';

// Example 1: Basic usage with default settings
export function BasicNavigationExample() {
    const handleNext = () => console.log('Navigate next');
    const handlePrevious = () => console.log('Navigate previous');
    const handlePause = () => console.log('Pause/Play');

    return (
        <div className="relative w-full h-96 bg-gray-900">
            <NavigationOverlay
                onNavigateNext={handleNext}
                onNavigatePrevious={handlePrevious}
                onPause={handlePause}
            />
        </div>
    );
}

// Example 2: Custom swipe configuration for more sensitive gestures
export function SensitiveSwipeExample() {
    const customSwipeConfig = {
        minDistance: 30, // Lower threshold for easier swipes
        maxTime: 400, // Longer time allowance
        velocityThreshold: 0.05, // Lower velocity requirement
        momentumMultiplier: 2.0 // Higher momentum for more dramatic feedback
    };

    return (
        <div className="relative w-full h-96 bg-gray-900">
            <NavigationOverlay
                swipeConfig={customSwipeConfig}
                enableMomentum={true}
                onNavigateNext={() => console.log('Sensitive swipe next')}
                onNavigatePrevious={() => console.log('Sensitive swipe previous')}
            />
        </div>
    );
}

// Example 3: Disabled momentum for consistent feedback
export function NoMomentumExample() {
    return (
        <div className="relative w-full h-96 bg-gray-900">
            <NavigationOverlay
                enableMomentum={false}
                onNavigateNext={() => console.log('Consistent feedback next')}
                onNavigatePrevious={() => console.log('Consistent feedback previous')}
            />
        </div>
    );
}

// Example 4: Strict swipe configuration for precise gestures
export function StrictSwipeExample() {
    const strictSwipeConfig = {
        minDistance: 80, // Higher threshold
        maxTime: 200, // Shorter time requirement
        maxVerticalDistance: 50, // Less vertical tolerance
        velocityThreshold: 0.3, // Higher velocity requirement
        momentumMultiplier: 1.0 // No momentum amplification
    };

    return (
        <div className="relative w-full h-96 bg-gray-900">
            <NavigationOverlay
                swipeConfig={strictSwipeConfig}
                onNavigateNext={() => console.log('Strict swipe next')}
                onNavigatePrevious={() => console.log('Strict swipe previous')}
            />
        </div>
    );
}

// Example 5: Disabled overlay for loading states
export function DisabledExample() {
    return (
        <div className="relative w-full h-96 bg-gray-900">
            <NavigationOverlay
                disabled={true}
                onNavigateNext={() => console.log('This should not fire')}
                onNavigatePrevious={() => console.log('This should not fire')}
            />
            <div className="absolute inset-0 flex items-center justify-center text-white">
                Loading...
            </div>
        </div>
    );
}

// Example 6: Integration with story context (typical usage)
export function StoryContextExample() {
    // This would typically be used within a StoryProvider
    return (
        <div className="relative w-full h-96 bg-gray-900">
            {/* NavigationOverlay automatically uses story context when no callbacks provided */}
            <NavigationOverlay className="z-30" />

            {/* Story content would go here */}
            <div className="absolute inset-0 flex items-center justify-center text-white">
                Story Content
            </div>
        </div>
    );
}