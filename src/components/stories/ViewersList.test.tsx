import React from 'react';
import { render, screen } from '@testing-library/react';
import { ViewersList } from './ViewersList';
import { StoryView } from '../../types/stories';

// Mock data for testing
const mockViewers: StoryView[] = [
    {
        storyId: 'story1',
        viewerId: 'user1',
        viewerUsername: 'john_doe',
        viewerAvatarUrl: 'https://example.com/avatar1.jpg',
        viewedAt: new Date('2024-01-01T10:00:00Z'),
        sessionId: 'session1'
    },
    {
        storyId: 'story1',
        viewerId: 'user2',
        viewerUsername: 'jane_smith',
        viewerAvatarUrl: 'https://example.com/avatar2.jpg',
        viewedAt: new Date('2024-01-01T11:00:00Z'),
        sessionId: 'session2'
    },
    {
        storyId: 'story1',
        viewerId: 'user3',
        viewerUsername: 'bob_wilson',
        viewerAvatarUrl: 'https://example.com/avatar3.jpg',
        viewedAt: new Date('2024-01-01T09:00:00Z'),
        sessionId: 'session3'
    }
];

describe('ViewersList', () => {
    beforeEach(() => {
        // Mock Date.now() for consistent timestamp testing
        jest.useFakeTimers();
        jest.setSystemTime(new Date('2024-01-01T12:00:00Z'));
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    describe('Empty State', () => {
        it('should display empty state when no viewers exist', () => {
            render(<ViewersList viewers={[]} />);

            expect(screen.getByText('No views yet')).toBeInTheDocument();
            expect(screen.getByText('Be the first to view this story')).toBeInTheDocument();
        });

        it('should apply custom className in empty state', () => {
            const { container } = render(<ViewersList viewers={[]} className="custom-class" />);

            expect(container.firstChild).toHaveClass('custom-class');
        });
    });

    describe('Compact Mode', () => {
        it('should display viewer avatars and count in compact mode', () => {
            render(<ViewersList viewers={mockViewers} compact={true} />);

            // Should show view count
            expect(screen.getByText('3 views')).toBeInTheDocument();

            // Should show avatars (check by alt text)
            expect(screen.getByAltText('jane_smith viewed this story')).toBeInTheDocument();
            expect(screen.getByAltText('john_doe viewed this story')).toBeInTheDocument();
            expect(screen.getByAltText('bob_wilson viewed this story')).toBeInTheDocument();
        });

        it('should handle singular view count correctly', () => {
            render(<ViewersList viewers={[mockViewers[0]]} compact={true} />);

            expect(screen.getByText('1 view')).toBeInTheDocument();
        });

        it('should limit avatars to first 3 viewers in compact mode', () => {
            const manyViewers = Array.from({ length: 6 }, (_, i) => ({
                ...mockViewers[0],
                viewerId: `user${i}`,
                viewerUsername: `user${i}`,
                viewerAvatarUrl: `https://example.com/avatar${i}.jpg`
            }));

            render(<ViewersList viewers={manyViewers} compact={true} />);

            // Should show total count
            expect(screen.getByText('6 views')).toBeInTheDocument();

            // Should only show first 3 avatars
            const avatars = screen.getAllByRole('listitem');
            expect(avatars).toHaveLength(3);
        });
    });

    describe('Full Mode', () => {
        it('should display full viewer list with usernames and timestamps', () => {
            render(<ViewersList viewers={mockViewers} />);

            // Should show header with count
            expect(screen.getByText('Viewed by 3 people')).toBeInTheDocument();

            // Should show all usernames
            expect(screen.getByText('john_doe')).toBeInTheDocument();
            expect(screen.getByText('jane_smith')).toBeInTheDocument();
            expect(screen.getByText('bob_wilson')).toBeInTheDocument();

            // Should show timestamps (relative to mocked current time)
            expect(screen.getByText('1h ago')).toBeInTheDocument(); // jane_smith (most recent)
            expect(screen.getByText('2h ago')).toBeInTheDocument(); // john_doe
            expect(screen.getByText('3h ago')).toBeInTheDocument(); // bob_wilson (oldest)
        });

        it('should handle singular viewer count correctly', () => {
            render(<ViewersList viewers={[mockViewers[0]]} />);

            expect(screen.getByText('Viewed by 1 person')).toBeInTheDocument();
        });

        it('should sort viewers by most recent first', () => {
            render(<ViewersList viewers={mockViewers} />);

            const usernames = screen.getAllByText(/^(john_doe|jane_smith|bob_wilson)$/);

            // jane_smith should be first (most recent), bob_wilson should be last (oldest)
            expect(usernames[0]).toHaveTextContent('jane_smith');
            expect(usernames[2]).toHaveTextContent('bob_wilson');
        });

        it('should limit visible viewers and show remaining count', () => {
            const manyViewers = Array.from({ length: 8 }, (_, i) => ({
                ...mockViewers[0],
                viewerId: `user${i}`,
                viewerUsername: `user${i}`,
                viewedAt: new Date(`2024-01-01T${10 + i}:00:00Z`)
            }));

            render(<ViewersList viewers={manyViewers} maxVisible={5} />);

            // Should show header with total count
            expect(screen.getByText('Viewed by 8 people')).toBeInTheDocument();

            // Should show remaining count
            expect(screen.getByText('and 3 more people')).toBeInTheDocument();
        });

        it('should handle singular remaining count correctly', () => {
            const sixViewers = Array.from({ length: 6 }, (_, i) => ({
                ...mockViewers[0],
                viewerId: `user${i}`,
                viewerUsername: `user${i}`,
                viewedAt: new Date(`2024-01-01T${10 + i}:00:00Z`)
            }));

            render(<ViewersList viewers={sixViewers} maxVisible={5} />);

            expect(screen.getByText('and 1 more person')).toBeInTheDocument();
        });
    });

    describe('Timestamp Formatting', () => {
        it('should format recent timestamps correctly', () => {
            const recentViewers: StoryView[] = [
                {
                    ...mockViewers[0],
                    viewedAt: new Date('2024-01-01T11:59:30Z') // 30 seconds ago
                },
                {
                    ...mockViewers[1],
                    viewedAt: new Date('2024-01-01T11:30:00Z') // 30 minutes ago
                }
            ];

            render(<ViewersList viewers={recentViewers} />);

            expect(screen.getByText('Just now')).toBeInTheDocument();
            expect(screen.getByText('30m ago')).toBeInTheDocument();
        });

        it('should format older timestamps correctly', () => {
            const olderViewers: StoryView[] = [
                {
                    ...mockViewers[0],
                    viewedAt: new Date('2023-12-31T12:00:00Z') // 1 day ago
                },
                {
                    ...mockViewers[1],
                    viewedAt: new Date('2023-12-25T12:00:00Z') // 1 week ago
                }
            ];

            render(<ViewersList viewers={olderViewers} />);

            expect(screen.getByText('1d ago')).toBeInTheDocument();
            expect(screen.getByText('25/12/2023')).toBeInTheDocument();
        });
    });

    describe('Error Handling', () => {
        it('should handle broken avatar URLs gracefully', () => {
            const viewerWithBrokenAvatar: StoryView = {
                ...mockViewers[0],
                viewerAvatarUrl: 'https://broken-url.com/avatar.jpg'
            };

            render(<ViewersList viewers={[viewerWithBrokenAvatar]} />);

            const avatar = screen.getByAltText("john_doe's profile picture");
            expect(avatar).toBeInTheDocument();

            // Simulate image load error
            const errorEvent = new Event('error');
            avatar.dispatchEvent(errorEvent);

            // Should have fallback SVG data URL
            expect(avatar.getAttribute('src')).toMatch(/^data:image\/svg\+xml;base64,/);
        });
    });

    describe('Accessibility', () => {
        it('should have proper alt text for avatars', () => {
            render(<ViewersList viewers={mockViewers} />);

            mockViewers.forEach(viewer => {
                const avatar = screen.getByAltText(`${viewer.viewerUsername}'s profile picture`);
                expect(avatar).toBeInTheDocument();
            });
        });

        it('should have proper semantic structure', () => {
            render(<ViewersList viewers={mockViewers} />);

            // Should have a heading
            expect(screen.getByRole('heading', { level: 3 })).toBeInTheDocument();

            // Should have images with alt text
            const images = screen.getAllByRole('img');
            expect(images.length).toBeGreaterThan(0);
            images.forEach(img => {
                expect(img).toHaveAttribute('alt');
            });
        });
    });
});