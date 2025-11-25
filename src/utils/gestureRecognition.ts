/**
 * Gesture recognition utilities for story navigation
 * Provides configurable swipe detection with momentum-based navigation
 */

export interface SwipeConfig {
    minDistance: number; // Minimum distance for a swipe (px)
    maxTime: number; // Maximum time for a swipe (ms)
    maxVerticalDistance: number; // Maximum vertical movement allowed (px)
    velocityThreshold: number; // Minimum velocity for momentum-based navigation (px/ms)
    momentumMultiplier: number; // Multiplier for momentum calculation
}

export interface TouchPoint {
    x: number;
    y: number;
    timestamp: number;
}

export interface SwipeResult {
    isSwipe: boolean;
    direction: 'left' | 'right' | 'up' | 'down' | null;
    distance: number;
    velocity: number;
    momentum: number;
    duration: number;
}

export interface GestureState {
    startPoint: TouchPoint | null;
    currentPoint: TouchPoint | null;
    isTracking: boolean;
}

export class GestureRecognizer {
    private config: SwipeConfig;
    private state: GestureState;

    constructor(config: Partial<SwipeConfig> = {}) {
        this.config = {
            minDistance: 50,
            maxTime: 300,
            maxVerticalDistance: 100,
            velocityThreshold: 0.1, // px/ms
            momentumMultiplier: 1.5,
            ...config
        };

        this.state = {
            startPoint: null,
            currentPoint: null,
            isTracking: false
        };
    }

    /**
     * Update gesture configuration
     */
    updateConfig(newConfig: Partial<SwipeConfig>): void {
        this.config = { ...this.config, ...newConfig };
    }

    /**
     * Start tracking a gesture
     */
    startGesture(x: number, y: number): void {
        const timestamp = Date.now();
        this.state = {
            startPoint: { x, y, timestamp },
            currentPoint: { x, y, timestamp },
            isTracking: true
        };
    }

    /**
     * Update current gesture position
     */
    updateGesture(x: number, y: number): void {
        if (!this.state.isTracking || !this.state.startPoint) {
            return;
        }

        this.state.currentPoint = {
            x,
            y,
            timestamp: Date.now()
        };
    }

    /**
     * End gesture tracking and analyze the gesture
     */
    endGesture(): SwipeResult {
        if (!this.state.isTracking || !this.state.startPoint || !this.state.currentPoint) {
            return this.createEmptyResult();
        }

        const result = this.analyzeGesture();
        this.resetState();
        return result;
    }

    /**
     * Cancel current gesture tracking
     */
    cancelGesture(): void {
        this.resetState();
    }

    /**
     * Check if currently tracking a gesture
     */
    isTracking(): boolean {
        return this.state.isTracking;
    }

    /**
     * Analyze the current gesture and determine if it's a valid swipe
     */
    private analyzeGesture(): SwipeResult {
        const { startPoint, currentPoint } = this.state;

        if (!startPoint || !currentPoint) {
            return this.createEmptyResult();
        }

        const deltaX = currentPoint.x - startPoint.x;
        const deltaY = currentPoint.y - startPoint.y;
        const duration = currentPoint.timestamp - startPoint.timestamp;

        const horizontalDistance = Math.abs(deltaX);
        const verticalDistance = Math.abs(deltaY);
        const totalDistance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

        // Calculate velocity
        const velocity = duration > 0 ? totalDistance / duration : 0;

        // Calculate momentum (velocity * distance with multiplier)
        const momentum = velocity * totalDistance * this.config.momentumMultiplier;

        // Determine primary direction
        let direction: 'left' | 'right' | 'up' | 'down' | null = null;
        if (horizontalDistance > verticalDistance) {
            direction = deltaX > 0 ? 'right' : 'left';
        } else {
            direction = deltaY > 0 ? 'down' : 'up';
        }

        // Check if this qualifies as a swipe
        const isValidSwipe = this.isValidSwipe(
            horizontalDistance,
            verticalDistance,
            duration,
            velocity,
            direction
        );

        return {
            isSwipe: isValidSwipe,
            direction: isValidSwipe ? direction : null,
            distance: totalDistance,
            velocity,
            momentum,
            duration
        };
    }

    /**
     * Determine if the gesture meets swipe criteria
     */
    private isValidSwipe(
        horizontalDistance: number,
        verticalDistance: number,
        duration: number,
        velocity: number,
        direction: 'left' | 'right' | 'up' | 'down'
    ): boolean {
        // For horizontal swipes (left/right navigation)
        if (direction === 'left' || direction === 'right') {
            return (
                horizontalDistance >= this.config.minDistance &&
                duration <= this.config.maxTime &&
                verticalDistance <= this.config.maxVerticalDistance &&
                velocity >= this.config.velocityThreshold
            );
        }

        // For vertical swipes (up/down - could be used for other features)
        if (direction === 'up' || direction === 'down') {
            return (
                verticalDistance >= this.config.minDistance &&
                duration <= this.config.maxTime &&
                horizontalDistance <= this.config.maxVerticalDistance &&
                velocity >= this.config.velocityThreshold
            );
        }

        return false;
    }

    /**
     * Create an empty result for invalid gestures
     */
    private createEmptyResult(): SwipeResult {
        return {
            isSwipe: false,
            direction: null,
            distance: 0,
            velocity: 0,
            momentum: 0,
            duration: 0
        };
    }

    /**
     * Reset the gesture state
     */
    private resetState(): void {
        this.state = {
            startPoint: null,
            currentPoint: null,
            isTracking: false
        };
    }
}

/**
 * Create a gesture recognizer with default configuration for story navigation
 */
export function createStoryGestureRecognizer(config?: Partial<SwipeConfig>): GestureRecognizer {
    const defaultConfig: SwipeConfig = {
        minDistance: 50, // 50px minimum swipe
        maxTime: 300, // 300ms maximum duration
        maxVerticalDistance: 100, // 100px max vertical movement
        velocityThreshold: 0.15, // Slightly higher threshold for more intentional swipes
        momentumMultiplier: 1.2 // Moderate momentum for smooth navigation
    };

    return new GestureRecognizer({ ...defaultConfig, ...config });
}

/**
 * Utility function to detect if touch events are supported
 */
export function isTouchSupported(): boolean {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
}

/**
 * Utility function to get touch coordinates from event
 */
export function getTouchCoordinates(event: TouchEvent): { x: number; y: number } | null {
    if (event.touches.length === 0 && event.changedTouches.length === 0) {
        return null;
    }

    const touch = event.touches[0] || event.changedTouches[0];
    return {
        x: touch.clientX,
        y: touch.clientY
    };
}

/**
 * Utility function to prevent default touch behaviors that might interfere with gestures
 */
export function preventTouchDefaults(event: TouchEvent): void {
    // Prevent scrolling, zooming, and other default touch behaviors
    if (event.touches.length > 1) {
        event.preventDefault(); // Prevent multi-touch gestures
    }
}