import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ProgressBar, ProgressSegment } from './ProgressBar';
import { StoryProvider } from '../../contexts/StoryContext';
import { StoryCollection, StoryItem, StoryCreator } from '../../types/stories';

// Mock the StoryContext
const mockNavigateNext = jest.fn();
const mockJumpToStory = jest.fn();

jest.mock('../../contexts/StoryContext', () => ({
    ...jest.requireActual('../../contexts/StoryContext'),
    useStoryContext: () => ({
        navigateNext: mockNavigateNext,
        jumpToStory: mockJumpToStory,
    }),
}));

describe('ProgressBar Component', () => {
    const mockCreator: StoryCreator = {
        id: 'creator1',
        username: 'testuser',
        displayName: 'Test User',
        avatarUrl: 'https://example.com/avatar.jpg',
        isVerified: false,
    };

    const mockStories: StoryItem[] = [
        {
            id: 'story1',
            type: 'image',
            contentUrl: 'https://example.com/image1.jpg',
            duration: 5000,
            createdAt: new Date(),
        },
        {
            id: 'story2',
            type: 'image',
            contentUrl: 'https://example.com/image2.jpg',
            duration: 3000,
            createdAt: new Date(),
        },
        {
            id: 'story3',
            type: 'video',
            contentUrl: 'https://example.com/video1.mp4',
            duration: 10000,
            createdAt: new Date(),
        },
    ];

    const mockCollection: StoryCollection = {
        id: 'collection1',
        creator: mockCreator,
        stories: mockStories,
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders progress segments for each story in collection', () => {
        render(
            <StoryProvider>
                <ProgressBar
                    collection={mockCollection}
                    currentStoryIndex={0}
                    isPlaying={false}
                />
            </StoryProvider>
        );

        // Should render 3 progress segments
        const progressElements = screen.getAllByRole('button');
        expect(progressElements).toHaveLength(3);
    });

    it('shows correct states for progress segments', () => {
        render(
            <StoryProvider>
                <ProgressBar
                    collection={mockCollection}
                    currentStoryIndex={1}
                    isPlaying={false}
                />
            </StoryProvider>
        );

        const progressElements = screen.getAllByRole('button');

        // First story should be complete (has white background)
        expect(progressElements[0]).toHaveClass('bg-white');

        // Second story should be active (has gray background with relative positioning)
        expect(progressElements[1]).toHaveClass('bg-gray-600', 'relative');

        // Third story should be idle (has gray background with opacity)
        expect(progressElements[2]).toHaveClass('bg-gray-600', 'bg-opacity-50');
    });

    it('handles segment clicks to jump to stories', () => {
        render(
            <StoryProvider>
                <ProgressBar
                    collection={mockCollection}
                    currentStoryIndex={0}
                    isPlaying={false}
                />
            </StoryProvider>
        );

        const progressElements = screen.getAllByRole('button');

        // Click on the second segment
        fireEvent.click(progressElements[1]);

        expect(mockJumpToStory).toHaveBeenCalledWith('collection1', 'story2');
    });

    it('returns null for empty collection', () => {
        const emptyCollection: StoryCollection = {
            ...mockCollection,
            stories: [],
        };

        const { container } = render(
            <StoryProvider>
                <ProgressBar
                    collection={emptyCollection}
                    currentStoryIndex={0}
                    isPlaying={false}
                />
            </StoryProvider>
        );

        expect(container.firstChild).toBeNull();
    });
});

describe('ProgressSegment Component', () => {
    const mockStory: StoryItem = {
        id: 'story1',
        type: 'image',
        contentUrl: 'https://example.com/image1.jpg',
        duration: 5000,
        createdAt: new Date(),
    };

    it('renders with idle state', () => {
        render(
            <ProgressSegment
                story={mockStory}
                state="idle"
                progress={0}
            />
        );

        const segment = screen.getByRole('button');
        expect(segment).toHaveClass('bg-gray-600', 'bg-opacity-50');
    });

    it('renders with complete state', () => {
        render(
            <ProgressSegment
                story={mockStory}
                state="complete"
                progress={100}
            />
        );

        const segment = screen.getByRole('button');
        expect(segment).toHaveClass('bg-white');
    });

    it('renders with active state and progress bar', () => {
        render(
            <ProgressSegment
                story={mockStory}
                state="active"
                progress={50}
            />
        );

        const segment = screen.getByRole('button');
        expect(segment).toHaveClass('bg-gray-600', 'relative');

        // Should have a progress bar inside
        const progressBar = segment.querySelector('.absolute');
        expect(progressBar).toBeInTheDocument();
        expect(progressBar).toHaveStyle('width: 50%');
    });

    it('handles keyboard navigation', () => {
        const mockOnClick = jest.fn();

        render(
            <ProgressSegment
                story={mockStory}
                state="active"
                progress={25}
                onClick={mockOnClick}
            />
        );

        const segment = screen.getByRole('button');

        // Test Enter key
        fireEvent.keyDown(segment, { key: 'Enter' });
        expect(mockOnClick).toHaveBeenCalledTimes(1);

        // Test Space key
        fireEvent.keyDown(segment, { key: ' ' });
        expect(mockOnClick).toHaveBeenCalledTimes(2);

        // Test other key (should not trigger)
        fireEvent.keyDown(segment, { key: 'a' });
        expect(mockOnClick).toHaveBeenCalledTimes(2);
    });
});