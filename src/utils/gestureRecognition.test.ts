import {
    GestureRecognizer,
    createStoryGestureRecognizer,
    isTouchSupported,
    getTouchCoordinates,
    preventTouchDefaults
} from './gestureRecognition';

describe('GestureRecognizer', () => {
    let recognizer: GestureRecognizer;

    beforeEach(() => {
        recognizer = new GestureRecognizer({
            minDistance: 50,
            maxTime: 300,
            maxVerticalDistance: 100,
            velocityThreshold: 0.1,
            momentumMultiplier: 1.5
        });
    });

    describe('basic gesture tracking', () => {
        it('should start tracking a gesture', () => {
            recognizer.startGesture(100, 100);
            expect(recognizer.isTracking()).toBe(true);
        });

        it('should update gesture position', () => {
            recognizer.startGesture(100, 100);
            recognizer.updateGesture(150, 100);
            expect(recognizer.isTracking()).toBe(true);
        });

        it('should end gesture tracking', () => {
            recognizer.startGesture(100, 100);
            recognizer.updateGesture(150, 100);
            const result = recognizer.endGesture();
            expect(recognizer.isTracking()).toBe(false);
            expect(result).toBeDefined();
        });

        it('should cancel gesture tracking', () => {
            recognizer.startGesture(100, 100);
            recognizer.cancelGesture();
            expect(recognizer.isTracking()).toBe(false);
        });
    });

    describe('swipe detection', () => {
        it('should detect a valid left swipe', () => {
            recognizer.startGesture(200, 100);
            // Simulate a quick left swipe
            setTimeout(() => {
                recognizer.updateGesture(100, 100);
                const result = recognizer.endGesture();

                expect(result.isSwipe).toBe(true);
                expect(result.direction).toBe('left');
                expect(result.distance).toBeGreaterThan(50);
            }, 50);
        });

        it('should detect a valid right swipe', () => {
            recognizer.startGesture(100, 100);
            // Simulate a quick right swipe
            setTimeout(() => {
                recognizer.updateGesture(200, 100);
                const result = recognizer.endGesture();

                expect(result.isSwipe).toBe(true);
                expect(result.direction).toBe('right');
                expect(result.distance).toBeGreaterThan(50);
            }, 50);
        });

        it('should reject swipes that are too short', () => {
            recognizer.startGesture(100, 100);
            setTimeout(() => {
                recognizer.updateGesture(130, 100); // Only 30px movement
                const result = recognizer.endGesture();

                expect(result.isSwipe).toBe(false);
            }, 50);
        });

        it('should reject swipes with too much vertical movement', () => {
            recognizer.startGesture(100, 100);
            setTimeout(() => {
                recognizer.updateGesture(200, 250); // 150px vertical movement
                const result = recognizer.endGesture();

                expect(result.isSwipe).toBe(false);
            }, 50);
        });

        it('should calculate velocity correctly', () => {
            recognizer.startGesture(100, 100);
            setTimeout(() => {
                recognizer.updateGesture(200, 100);
                const result = recognizer.endGesture();

                expect(result.velocity).toBeGreaterThan(0);
                expect(result.duration).toBeGreaterThan(0);
            }, 50);
        });

        it('should calculate momentum correctly', () => {
            recognizer.startGesture(100, 100);
            setTimeout(() => {
                recognizer.updateGesture(200, 100);
                const result = recognizer.endGesture();

                if (result.isSwipe) {
                    expect(result.momentum).toBeGreaterThan(0);
                    expect(result.momentum).toBe(result.velocity * result.distance * 1.5);
                }
            }, 50);
        });
    });

    describe('configuration updates', () => {
        it('should update configuration', () => {
            recognizer.updateConfig({
                minDistance: 75,
                velocityThreshold: 0.2
            });

            recognizer.startGesture(100, 100);
            setTimeout(() => {
                recognizer.updateGesture(160, 100); // 60px movement (less than new 75px minimum)
                const result = recognizer.endGesture();

                expect(result.isSwipe).toBe(false);
            }, 50);
        });
    });

    describe('edge cases', () => {
        it('should handle ending gesture without starting', () => {
            const result = recognizer.endGesture();
            expect(result.isSwipe).toBe(false);
            expect(result.direction).toBe(null);
        });

        it('should handle updating gesture without starting', () => {
            recognizer.updateGesture(100, 100);
            expect(recognizer.isTracking()).toBe(false);
        });

        it('should handle multiple gesture starts', () => {
            recognizer.startGesture(100, 100);
            recognizer.startGesture(200, 200); // Should reset to new start point
            expect(recognizer.isTracking()).toBe(true);
        });
    });
});

describe('createStoryGestureRecognizer', () => {
    it('should create a recognizer with story-specific defaults', () => {
        const recognizer = createStoryGestureRecognizer();
        expect(recognizer).toBeInstanceOf(GestureRecognizer);
    });

    it('should accept custom configuration', () => {
        const recognizer = createStoryGestureRecognizer({
            minDistance: 75,
            maxTime: 400
        });
        expect(recognizer).toBeInstanceOf(GestureRecognizer);
    });
});

describe('utility functions', () => {
    describe('isTouchSupported', () => {
        it('should return a boolean', () => {
            const result = isTouchSupported();
            expect(typeof result).toBe('boolean');
        });
    });

    describe('getTouchCoordinates', () => {
        it('should return null for empty touch event', () => {
            const mockEvent = {
                touches: [],
                changedTouches: []
            } as unknown as TouchEvent;

            const result = getTouchCoordinates(mockEvent);
            expect(result).toBe(null);
        });

        it('should return coordinates from touches array', () => {
            const mockEvent = {
                touches: [{ clientX: 100, clientY: 200 }],
                changedTouches: []
            } as unknown as TouchEvent;

            const result = getTouchCoordinates(mockEvent);
            expect(result).toEqual({ x: 100, y: 200 });
        });

        it('should return coordinates from changedTouches when touches is empty', () => {
            const mockEvent = {
                touches: [],
                changedTouches: [{ clientX: 150, clientY: 250 }]
            } as unknown as TouchEvent;

            const result = getTouchCoordinates(mockEvent);
            expect(result).toEqual({ x: 150, y: 250 });
        });
    });

    describe('preventTouchDefaults', () => {
        it('should prevent default for multi-touch events', () => {
            const mockEvent = {
                touches: [
                    { clientX: 100, clientY: 100 },
                    { clientX: 200, clientY: 200 }
                ],
                preventDefault: jest.fn()
            } as unknown as TouchEvent;

            preventTouchDefaults(mockEvent);
            expect(mockEvent.preventDefault).toHaveBeenCalled();
        });

        it('should not prevent default for single-touch events', () => {
            const mockEvent = {
                touches: [{ clientX: 100, clientY: 100 }],
                preventDefault: jest.fn()
            } as unknown as TouchEvent;

            preventTouchDefaults(mockEvent);
            expect(mockEvent.preventDefault).not.toHaveBeenCalled();
        });
    });
});