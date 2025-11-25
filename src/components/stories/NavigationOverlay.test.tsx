import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { NavigationOverlay } from './NavigationOverlay';
import { StoryProvider } from '../../contexts/StoryContext';
import { StoryCollection } from '../../types/stories';

// Mock story data
const mockStoryCollection: StoryCollection = {
    id: 'collection-1',
    creator: {
        id: 'user-1',
        username: 'testuser',
        displayName: 'Test User',
        avatarUrl: 'https://example.com/avatar.jpg',
        isVerified: false
    },
    stories: [
        {
            id: 'story-1',
            type: 'image',
            contentUrl: 'https://example.com/image1.jpg',
            duration: 5000,
            createdAt: new Date('2023-01-01T00:00:00Z')
        },
        {
            id: 'story-2',
            type: 'image',
            contentUrl: 'https://example.com/image2.jpg',
            duration: 5000,
            createdAt: new Date('2023-01-01T00:01:00Z')
        }
    ],
    createdAt: new Date('2023-01-01T00:00:00Z'),
    expiresAt: new Date('2023-01-02T00:00:00Z')
};

const renderWithProvider = (component: React.ReactElement) => {
    return render(
        <StoryProvider>
            {component}
        </StoryProvider>
    );
};

describe('NavigationOverlay', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders without crashing', () => {
        renderWithProvider(<NavigationOverlay />);
        expect(screen.getByRole('button', { name: /Story navigation overlay/ })).toBeInTheDocument();
    });

    it('calls onNavigateNext when right side is clicked', () => {
        const mockNavigateNext = jest.fn();
        renderWithProvider(
            <NavigationOverlay onNavigateNext={mockNavigateNext} />
        );

        const overlay = screen.getByRole('button', { name: /Story navigation overlay/ });

        // Mock getBoundingClientRect to simulate a 300px wide overlay
        jest.spyOn(overlay, 'getBoundingClientRect').mockReturnValue({
            left: 0,
            top: 0,
            right: 300,
            bottom: 200,
            width: 300,
            height: 200,
            x: 0,
            y: 0,
            toJSON: () => ({})
        });

        // Click on the right side (80% of width = 240px)
        fireEvent.click(overlay, { clientX: 240, clientY: 100 });

        expect(mockNavigateNext).toHaveBeenCalledTimes(1);
    });

    it('calls onNavigatePrevious when left side is clicked', () => {
        const mockNavigatePrevious = jest.fn();
        renderWithProvider(
            <NavigationOverlay onNavigatePrevious={mockNavigatePrevious} />
        );

        const overlay = screen.getByRole('button', { name: /Story navigation overlay/ });

        // Mock getBoundingClientRect to simulate a 300px wide overlay
        jest.spyOn(overlay, 'getBoundingClientRect').mockReturnValue({
            left: 0,
            top: 0,
            right: 300,
            bottom: 200,
            width: 300,
            height: 200,
            x: 0,
            y: 0,
            toJSON: () => ({})
        });

        // Click on the left side (20% of width = 60px)
        fireEvent.click(overlay, { clientX: 60, clientY: 100 });

        expect(mockNavigatePrevious).toHaveBeenCalledTimes(1);
    });

    it('calls onPause when center is clicked', () => {
        const mockPause = jest.fn();
        renderWithProvider(
            <NavigationOverlay onPause={mockPause} />
        );

        const overlay = screen.getByRole('button', { name: /Story navigation overlay/ });

        // Mock getBoundingClientRect to simulate a 300px wide overlay
        jest.spyOn(overlay, 'getBoundingClientRect').mockReturnValue({
            left: 0,
            top: 0,
            right: 300,
            bottom: 200,
            width: 300,
            height: 200,
            x: 0,
            y: 0,
            toJSON: () => ({})
        });

        // Click on the center (50% of width = 150px)
        fireEvent.click(overlay, { clientX: 150, clientY: 100 });

        expect(mockPause).toHaveBeenCalledTimes(1);
    });

    it('shows visual feedback when navigation occurs', async () => {
        const mockNavigateNext = jest.fn();
        renderWithProvider(
            <NavigationOverlay onNavigateNext={mockNavigateNext} />
        );

        const overlay = screen.getByRole('button', { name: /Story navigation overlay/ });

        // Mock getBoundingClientRect
        jest.spyOn(overlay, 'getBoundingClientRect').mockReturnValue({
            left: 0,
            top: 0,
            right: 300,
            bottom: 200,
            width: 300,
            height: 200,
            x: 0,
            y: 0,
            toJSON: () => ({})
        });

        // Click on the right side
        fireEvent.click(overlay, { clientX: 240, clientY: 100 });

        // Check that visual feedback appears
        const feedbackElement = overlay.querySelector('.bg-gradient-to-l');
        expect(feedbackElement).toBeInTheDocument();

        // Wait for feedback to disappear
        await waitFor(() => {
            const feedbackElementAfter = overlay.querySelector('.bg-gradient-to-l');
            expect(feedbackElementAfter).not.toBeInTheDocument();
        }, { timeout: 300 });
    });

    it('handles swipe gestures correctly', async () => {
        const mockNavigateNext = jest.fn();
        const mockNavigatePrevious = jest.fn();
        renderWithProvider(
            <NavigationOverlay
                onNavigateNext={mockNavigateNext}
                onNavigatePrevious={mockNavigatePrevious}
            />
        );

        const overlay = screen.getByRole('button', { name: /Story navigation overlay/ });

        // Simulate swipe left (should navigate next) - need to add a small delay for gesture recognition
        fireEvent.touchStart(overlay, {
            touches: [{ clientX: 200, clientY: 100 }]
        });

        // Add a small delay to simulate real gesture timing
        await new Promise(resolve => setTimeout(resolve, 10));

        fireEvent.touchMove(overlay, {
            touches: [{ clientX: 100, clientY: 100 }]
        });

        await new Promise(resolve => setTimeout(resolve, 10));

        fireEvent.touchEnd(overlay, {
            changedTouches: [{ clientX: 100, clientY: 100 }]
        });

        expect(mockNavigateNext).toHaveBeenCalledTimes(1);

        // Reset mocks
        mockNavigateNext.mockClear();
        mockNavigatePrevious.mockClear();

        // Simulate swipe right (should navigate previous)
        fireEvent.touchStart(overlay, {
            touches: [{ clientX: 100, clientY: 100 }]
        });

        await new Promise(resolve => setTimeout(resolve, 10));

        fireEvent.touchMove(overlay, {
            touches: [{ clientX: 200, clientY: 100 }]
        });

        await new Promise(resolve => setTimeout(resolve, 10));

        fireEvent.touchEnd(overlay, {
            changedTouches: [{ clientX: 200, clientY: 100 }]
        });

        expect(mockNavigatePrevious).toHaveBeenCalledTimes(1);
    });

    it('does not respond to interactions when disabled', () => {
        const mockNavigateNext = jest.fn();
        renderWithProvider(
            <NavigationOverlay onNavigateNext={mockNavigateNext} disabled={true} />
        );

        const overlay = screen.getByRole('button', { name: /Story navigation overlay/ });

        // Mock getBoundingClientRect
        jest.spyOn(overlay, 'getBoundingClientRect').mockReturnValue({
            left: 0,
            top: 0,
            right: 300,
            bottom: 200,
            width: 300,
            height: 200,
            x: 0,
            y: 0,
            toJSON: () => ({})
        });

        // Click on the right side
        fireEvent.click(overlay, { clientX: 240, clientY: 100 });

        expect(mockNavigateNext).not.toHaveBeenCalled();
    });

    it('ignores swipes that are too short or too slow', () => {
        const mockNavigateNext = jest.fn();
        renderWithProvider(
            <NavigationOverlay onNavigateNext={mockNavigateNext} />
        );

        const overlay = screen.getByRole('button', { name: /Story navigation overlay/ });

        // Simulate short swipe (less than 50px)
        fireEvent.touchStart(overlay, {
            touches: [{ clientX: 150, clientY: 100 }]
        });
        fireEvent.touchMove(overlay, {
            touches: [{ clientX: 130, clientY: 100 }]
        });
        fireEvent.touchEnd(overlay, {
            changedTouches: [{ clientX: 130, clientY: 100 }]
        });

        expect(mockNavigateNext).not.toHaveBeenCalled();
    });

    it('ignores swipes with too much vertical movement', () => {
        const mockNavigateNext = jest.fn();
        renderWithProvider(
            <NavigationOverlay onNavigateNext={mockNavigateNext} />
        );

        const overlay = screen.getByRole('button', { name: /Story navigation overlay/ });

        // Simulate swipe with too much vertical movement
        fireEvent.touchStart(overlay, {
            touches: [{ clientX: 200, clientY: 100 }]
        });
        fireEvent.touchMove(overlay, {
            touches: [{ clientX: 100, clientY: 250 }] // 150px vertical movement
        });
        fireEvent.touchEnd(overlay, {
            changedTouches: [{ clientX: 100, clientY: 250 }]
        });

        expect(mockNavigateNext).not.toHaveBeenCalled();
    });
});