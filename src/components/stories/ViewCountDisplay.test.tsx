import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ViewCountDisplay } from './ViewCountDisplay';
import { StoryView } from '../../types/stories';

// Mock data for testing
const mockViewers: StoryView[] = [
    {
        storyId: 'story1',
        viewerId: 'user1',
        viewerUsername: 'john_doe',
        viewerAvatarUrl: 'https://example.com/avatar1.jpg',
        viewedAt: new Date('2024-01-01T12:00:00Z'),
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
        viewedAt: new Date('2024-01-01T10:00:00Z'),
        sessionId: 'session3'
    }
];

describe('ViewCountDisplay', () => {
    describe('Empty State', () => {
        it('should display "No views" when view count is 0', () => {
            render(<ViewCountDisplay viewCount={0} />);

            expect(screen.getByText('No views')).toBeInTheDocument();
        });

        it('should not show avatars when view count is 0', () => {
            render(<ViewCountDisplay viewCount={0} recentViewers={mockViewers} />);

            const images = screen.queryAllByRole('img');
            expect(images).toHaveLength(0);
        });
    });

    describe('View Count Display', () => {
        it('should display correct view count with singular form', () => {
            render(<ViewCountDisplay viewCount={1} />);

            expect(screen.getByText('1 view')).toBeInTheDocument();
        });

        it('should display correct view count with plural form', () => {
            render(<ViewCountDisplay viewCount={5} />);

            expect(screen.getByText('5 views')).toBeInTheDocument();
        });

        it('should display view count without avatars when showAvatars is false', () => {
            render(
                <ViewCountDisplay
                    viewCount={3}
                    recentViewers={mockViewers}
                    showAvatars={false}
                />
            );

            expect(screen.getByText('3 views')).toBeInTheDocument();
            const images = screen.queryAllByRole('img');
            expect(images).toHaveLength(0);
        });
    });

    describe('Avatar Display', () => {
        it('should display viewer avatars when showAvatars is true', () => {
            render(
                <ViewCountDisplay
                    viewCount={3}
                    recentViewers={mockViewers}
                    showAvatars={true}
                />
            );

            // Should show avatars for all viewers
            expect(screen.getByAltText('john_doe')).toBeInTheDocument();
            expect(screen.getByAltText('jane_smith')).toBeInTheDocument();
            expect(screen.getByAltText('bob_wilson')).toBeInTheDocument();
        });

        it('should limit avatars to maxAvatars count', () => {
            render(
                <ViewCountDisplay
                    viewCount={3}
                    recentViewers={mockViewers}
                    maxAvatars={2}
                />
            );

            // Should only show first 2 avatars
            expect(screen.getByAltText('john_doe')).toBeInTheDocument();
            expect(screen.getByAltText('jane_smith')).toBeInTheDocument();
            expect(screen.queryByAltText('bob_wilson')).not.toBeInTheDocument();
        });

        it('should show remaining count when there are more viewers than maxAvatars', () => {
            const manyViewers = Array.from({ length: 6 }, (_, i) => ({
                ...mockViewers[0],
                viewerId: `user${i}`,
                viewerUsername: `user${i}`,
                viewerAvatarUrl: `https://example.com/avatar${i}.jpg`
            }));

            render(
                <ViewCountDisplay
                    viewCount={6}
                    recentViewers={manyViewers}
                    maxAvatars={3}
                />
            );

            // Should show +3 for remaining viewers
            expect(screen.getByText('+3')).toBeInTheDocument();
        });

        it('should sort viewers by most recent first', () => {
            render(
                <ViewCountDisplay
                    viewCount={3}
                    recentViewers={mockViewers}
                    maxAvatars={3}
                />
            );

            const avatars = screen.getAllByRole('img');

            // john_doe should be first (most recent), bob_wilson should be last (oldest)
            expect(avatars[0]).toHaveAttribute('alt', 'john_doe');
            expect(avatars[2]).toHaveAttribute('alt', 'bob_wilson');
        });
    });

    describe('Size Variants', () => {
        it('should apply small size classes', () => {
            const { container } = render(
                <ViewCountDisplay
                    viewCount={3}
                    recentViewers={mockViewers}
                    size="small"
                />
            );

            expect(container.firstChild).toHaveClass('text-xs');

            const avatars = screen.getAllByRole('img');
            avatars.forEach(avatar => {
                expect(avatar).toHaveClass('w-4', 'h-4');
            });
        });

        it('should apply medium size classes by default', () => {
            const { container } = render(
                <ViewCountDisplay
                    viewCount={3}
                    recentViewers={mockViewers}
                />
            );

            expect(container.firstChild).toHaveClass('text-sm');

            const avatars = screen.getAllByRole('img');
            avatars.forEach(avatar => {
                expect(avatar).toHaveClass('w-6', 'h-6');
            });
        });

        it('should apply large size classes', () => {
            const { container } = render(
                <ViewCountDisplay
                    viewCount={3}
                    recentViewers={mockViewers}
                    size="large"
                />
            );

            expect(container.firstChild).toHaveClass('text-base');

            const avatars = screen.getAllByRole('img');
            avatars.forEach(avatar => {
                expect(avatar).toHaveClass('w-8', 'h-8');
            });
        });
    });

    describe('Interaction', () => {
        it('should call onClick when clicked', () => {
            const mockOnClick = jest.fn();

            render(
                <ViewCountDisplay
                    viewCount={3}
                    onClick={mockOnClick}
                />
            );

            const container = screen.getByRole('button');
            fireEvent.click(container);

            expect(mockOnClick).toHaveBeenCalledTimes(1);
        });

        it('should call onClick when Enter key is pressed', () => {
            const mockOnClick = jest.fn();

            render(
                <ViewCountDisplay
                    viewCount={3}
                    onClick={mockOnClick}
                />
            );

            const container = screen.getByRole('button');
            fireEvent.keyDown(container, { key: 'Enter' });

            expect(mockOnClick).toHaveBeenCalledTimes(1);
        });

        it('should call onClick when Space key is pressed', () => {
            const mockOnClick = jest.fn();

            render(
                <ViewCountDisplay
                    viewCount={3}
                    onClick={mockOnClick}
                />
            );

            const container = screen.getByRole('button');
            fireEvent.keyDown(container, { key: ' ' });

            expect(mockOnClick).toHaveBeenCalledTimes(1);
        });

        it('should not have button role when onClick is not provided', () => {
            render(<ViewCountDisplay viewCount={3} />);

            expect(screen.queryByRole('button')).not.toBeInTheDocument();
        });

        it('should apply cursor-pointer class when onClick is provided', () => {
            const { container } = render(
                <ViewCountDisplay
                    viewCount={3}
                    onClick={() => { }}
                />
            );

            expect(container.firstChild).toHaveClass('cursor-pointer');
        });
    });

    describe('Error Handling', () => {
        it('should handle broken avatar URLs gracefully', () => {
            const viewerWithBrokenAvatar: StoryView = {
                ...mockViewers[0],
                viewerAvatarUrl: 'https://broken-url.com/avatar.jpg'
            };

            render(
                <ViewCountDisplay
                    viewCount={1}
                    recentViewers={[viewerWithBrokenAvatar]}
                />
            );

            const avatar = screen.getByAltText('john_doe');
            expect(avatar).toBeInTheDocument();

            // Simulate image load error
            const errorEvent = new Event('error');
            avatar.dispatchEvent(errorEvent);

            // Should have fallback SVG data URL
            expect(avatar.getAttribute('src')).toMatch(/^data:image\/svg\+xml;base64,/);
        });
    });

    describe('Custom Styling', () => {
        it('should apply custom className', () => {
            const { container } = render(
                <ViewCountDisplay
                    viewCount={3}
                    className="custom-class"
                />
            );

            expect(container.firstChild).toHaveClass('custom-class');
        });

        it('should combine custom className with default classes', () => {
            const { container } = render(
                <ViewCountDisplay
                    viewCount={3}
                    className="custom-class"
                    size="large"
                />
            );

            expect(container.firstChild).toHaveClass('custom-class', 'text-base');
        });
    });

    describe('Accessibility', () => {
        it('should have proper alt text for avatars', () => {
            render(
                <ViewCountDisplay
                    viewCount={3}
                    recentViewers={mockViewers}
                />
            );

            mockViewers.forEach(viewer => {
                const avatar = screen.getByAltText(viewer.viewerUsername);
                expect(avatar).toBeInTheDocument();
            });
        });

        it('should have proper tabIndex when clickable', () => {
            render(
                <ViewCountDisplay
                    viewCount={3}
                    onClick={() => { }}
                />
            );

            const container = screen.getByRole('button');
            expect(container).toHaveAttribute('tabIndex', '0');
        });

        it('should not have tabIndex when not clickable', () => {
            const { container } = render(<ViewCountDisplay viewCount={3} />);

            expect(container.firstChild).not.toHaveAttribute('tabIndex');
        });
    });
});