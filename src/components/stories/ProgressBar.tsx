'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { StoryCollection, StoryItem } from '../../types/stories';
import { useStoryContext } from '../../contexts/StoryContext';

export interface ProgressBarProps {
    collection: StoryCollection;
    currentStoryIndex: number;
    isPlaying: boolean;
    onStoryComplete?: () => void;
    className?: string;
}

export interface ProgressSegmentProps {
    story: StoryItem;
    state: 'idle' | 'active' | 'complete';
    progress: number; // 0-100 for active segments
    onClick?: () => void;
    className?: string;
}

export function ProgressSegment({
    story,
    state,
    progress,
    onClick,
    className = ''
}: ProgressSegmentProps) {
    const getSegmentClasses = () => {
        const baseClasses = 'h-1 rounded-full transition-all duration-200 cursor-pointer';

        switch (state) {
            case 'complete':
                return `${baseClasses} bg-white`;
            case 'active':
                return `${baseClasses} bg-gray-600 relative overflow-hidden`;
            case 'idle':
            default:
                return `${baseClasses} bg-gray-600 bg-opacity-50`;
        }
    };

    return (
        <div
            className={`${getSegmentClasses()} ${className}`}
            onClick={onClick}
            role="button"
            tabIndex={0}
            aria-label={`Story progress: ${state === 'complete' ? 'completed' : state === 'active' ? `${Math.round(progress)}% complete` : 'not started'}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={state === 'active' ? Math.round(progress) : state === 'complete' ? 100 : 0}
            onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && onClick) {
                    e.preventDefault();
                    onClick();
                }
            }}
        >
            {state === 'active' && (
                <div
                    className="absolute top-0 left-0 h-full bg-white transition-all duration-100 ease-linear"
                    style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
                />
            )}
        </div>
    );
}

export function ProgressBar({
    collection,
    currentStoryIndex,
    isPlaying,
    onStoryComplete,
    className = ''
}: ProgressBarProps) {
    const { jumpToStory, navigateNext } = useStoryContext();
    const [activeProgress, setActiveProgress] = useState(0);
    const [startTime, setStartTime] = useState<number | null>(null);

    const currentStory = collection.stories[currentStoryIndex];
    const storyDuration = currentStory?.duration || 5000; // Default 5 seconds

    // Reset progress when story changes
    useEffect(() => {
        setActiveProgress(0);
        setStartTime(null);
    }, [currentStoryIndex]);

    // Handle progress animation
    useEffect(() => {
        if (!isPlaying || !currentStory) {
            setStartTime(null);
            return;
        }

        const now = Date.now();
        setStartTime(now);

        const updateProgress = () => {
            if (!isPlaying || startTime === null) return;

            const elapsed = Date.now() - startTime;
            const progress = (elapsed / storyDuration) * 100;

            if (progress >= 100) {
                setActiveProgress(100);
                // Story completed, trigger navigation
                setTimeout(() => {
                    onStoryComplete?.();
                    navigateNext();
                }, 100); // Small delay to show completion
            } else {
                setActiveProgress(progress);
                requestAnimationFrame(updateProgress);
            }
        };

        const animationFrame = requestAnimationFrame(updateProgress);
        return () => cancelAnimationFrame(animationFrame);
    }, [isPlaying, startTime, storyDuration, currentStory, onStoryComplete, navigateNext]);

    // Handle clicks on progress segments to jump to specific stories
    const handleSegmentClick = useCallback((storyIndex: number) => {
        const targetStory = collection.stories[storyIndex];
        if (targetStory) {
            jumpToStory(collection.id, targetStory.id);
        }
    }, [collection.id, collection.stories, jumpToStory]);

    const getSegmentState = (index: number): 'idle' | 'active' | 'complete' => {
        if (index < currentStoryIndex) return 'complete';
        if (index === currentStoryIndex) return 'active';
        return 'idle';
    };

    if (!collection.stories.length) {
        return null;
    }

    return (
        <div
            className={`flex space-x-1 ${className}`}
            role="group"
            aria-label={`Story collection progress: ${currentStoryIndex + 1} of ${collection.stories.length} stories`}
            aria-describedby="progress-description"
        >
            <div id="progress-description" className="sr-only">
                Progress indicators for story collection. Click on any segment to jump to that story.
            </div>
            {collection.stories.map((story, index) => (
                <ProgressSegment
                    key={story.id}
                    story={story}
                    state={getSegmentState(index)}
                    progress={index === currentStoryIndex ? activeProgress : 0}
                    onClick={() => handleSegmentClick(index)}
                    className="flex-1"
                />
            ))}
        </div>
    );
}

export default ProgressBar;