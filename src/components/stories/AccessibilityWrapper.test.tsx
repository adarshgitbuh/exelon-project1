import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { AccessibilityWrapper } from './AccessibilityWrapper';

describe('AccessibilityWrapper', () => {
    const mockOnEscape = jest.fn();
    const mockOnKeyboardNavigation = jest.fn();

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders with proper ARIA attributes when active', () => {
        render(
            <AccessibilityWrapper
                isActive={true}
                onEscape={mockOnEscape}
                onKeyboardNavigation={mockOnKeyboardNavigation}
            >
                <div>Test content</div>
            </AccessibilityWrapper>
        );

        const wrapper = screen.getByRole('dialog');
        expect(wrapper).toHaveAttribute('aria-modal', 'true');
        expect(wrapper).toHaveAttribute('aria-label', 'Story viewer modal');
        expect(wrapper).toHaveAttribute('aria-describedby', 'story-viewer-description');
    });

    it('handles keyboard navigation correctly', () => {
        render(
            <AccessibilityWrapper
                isActive={true}
                onEscape={mockOnEscape}
                onKeyboardNavigation={mockOnKeyboardNavigation}
            >
                <div>Test content</div>
            </AccessibilityWrapper>
        );

        // Test Escape key
        fireEvent.keyDown(document, { key: 'Escape' });
        expect(mockOnEscape).toHaveBeenCalledTimes(1);

        // Test Arrow Right key
        fireEvent.keyDown(document, { key: 'ArrowRight' });
        expect(mockOnKeyboardNavigation).toHaveBeenCalledWith('next');

        // Test Arrow Left key
        fireEvent.keyDown(document, { key: 'ArrowLeft' });
        expect(mockOnKeyboardNavigation).toHaveBeenCalledWith('previous');

        // Test Spacebar
        fireEvent.keyDown(document, { key: ' ' });
        expect(mockOnKeyboardNavigation).toHaveBeenCalledWith('next');
    });

    it('includes screen reader instructions', () => {
        render(
            <AccessibilityWrapper
                isActive={true}
                onEscape={mockOnEscape}
                onKeyboardNavigation={mockOnKeyboardNavigation}
            >
                <div>Test content</div>
            </AccessibilityWrapper>
        );

        const description = screen.getByText(/Use arrow keys to navigate between stories/);
        expect(description).toBeInTheDocument();
        expect(description).toHaveClass('sr-only');
    });

    it('includes live region for announcements', () => {
        render(
            <AccessibilityWrapper
                isActive={true}
                onEscape={mockOnEscape}
                onKeyboardNavigation={mockOnKeyboardNavigation}
            >
                <div>Test content</div>
            </AccessibilityWrapper>
        );

        const liveRegion = document.querySelector('[aria-live]');
        expect(liveRegion).toBeInTheDocument();
        expect(liveRegion).toHaveAttribute('aria-atomic', 'true');
        expect(liveRegion).toHaveClass('sr-only');
    });

    it('does not handle keyboard events when inactive', () => {
        render(
            <AccessibilityWrapper
                isActive={false}
                onEscape={mockOnEscape}
                onKeyboardNavigation={mockOnKeyboardNavigation}
            >
                <div>Test content</div>
            </AccessibilityWrapper>
        );

        fireEvent.keyDown(document, { key: 'Escape' });
        fireEvent.keyDown(document, { key: 'ArrowRight' });

        expect(mockOnEscape).not.toHaveBeenCalled();
        expect(mockOnKeyboardNavigation).not.toHaveBeenCalled();
    });

    it('sets aria-modal to false when inactive', () => {
        render(
            <AccessibilityWrapper
                isActive={false}
                onEscape={mockOnEscape}
                onKeyboardNavigation={mockOnKeyboardNavigation}
            >
                <div>Test content</div>
            </AccessibilityWrapper>
        );

        const wrapper = screen.getByRole('dialog');
        expect(wrapper).toHaveAttribute('aria-modal', 'false');
    });
});