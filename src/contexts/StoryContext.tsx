'use client';

import React, { createContext, useContext, useReducer, ReactNode, useEffect } from 'react';
import { StoryCollection, StoryNavigationState, LoadingState } from '../types/stories';
import {
    StoryNavigationService,
    storyNavigationService,
    StoryPosition,
    NavigationResult
} from '../services/stories';

// Action types for the story state reducer
export type StoryAction =
    | { type: 'SET_COLLECTIONS'; payload: StoryCollection[] }
    | { type: 'NAVIGATE_NEXT' }
    | { type: 'NAVIGATE_PREVIOUS' }
    | { type: 'JUMP_TO_STORY'; payload: { collectionId: string; storyId: string } }
    | { type: 'SET_PLAYING'; payload: boolean }
    | { type: 'SET_PROGRESS'; payload: number }
    | { type: 'SET_LOADING_STATE'; payload: { storyId: string; state: LoadingState } }
    | { type: 'OPEN_VIEWER' }
    | { type: 'CLOSE_VIEWER' }
    | { type: 'RESTORE_STATE'; payload: Partial<StoryNavigationState> };

// Extended state that includes navigation service integration
export interface StoryContextState extends StoryNavigationState {
    navigationService: StoryNavigationService;
    isViewerOpen: boolean;
    error?: string;
}

// Context value interface
export interface StoryContextValue {
    state: StoryContextState;
    dispatch: React.Dispatch<StoryAction>;
    // Convenience methods
    navigateNext: () => void;
    navigatePrevious: () => void;
    jumpToStory: (collectionId: string, storyId: string) => void;
    setPlaying: (playing: boolean) => void;
    setProgress: (progress: number) => void;
    setLoadingState: (storyId: string, state: LoadingState) => void;
    closeViewer: () => void;
    openViewer: (collections: StoryCollection[], startPosition?: { collectionId: string; storyId: string }) => void;
    getCurrentPosition: () => StoryPosition | null;
    calculateProgress: () => number;
}

// Initial state
const initialState: StoryContextState = {
    collections: [],
    currentCollectionIndex: 0,
    currentStoryIndex: 0,
    isPlaying: false,
    progress: 0,
    loadingStates: {},
    navigationService: storyNavigationService,
    isViewerOpen: false
};

// Reducer function
function storyReducer(state: StoryContextState, action: StoryAction): StoryContextState {
    switch (action.type) {
        case 'SET_COLLECTIONS': {
            const collections = action.payload;
            state.navigationService.setCollections(collections);
            // Sync the navigation service position with context state
            state.navigationService.setCurrentPosition(0, 0);
            return {
                ...state,
                collections,
                currentCollectionIndex: 0,
                currentStoryIndex: 0,
                loadingStates: {},
                error: undefined
            };
        }

        case 'NAVIGATE_NEXT': {
            // First sync the navigation service with current context state
            state.navigationService.setCurrentPosition(state.currentCollectionIndex, state.currentStoryIndex);
            const result = state.navigationService.navigateNext();
            if (result.success) {
                if (result.shouldClose) {
                    return {
                        ...state,
                        isViewerOpen: false,
                        isPlaying: false
                    };
                }
                if (result.newPosition) {
                    return {
                        ...state,
                        currentCollectionIndex: result.newPosition.collectionIndex,
                        currentStoryIndex: result.newPosition.storyIndex,
                        progress: state.navigationService.calculateProgress(),
                        error: undefined
                    };
                }
            }
            return {
                ...state,
                error: result.error
            };
        }

        case 'NAVIGATE_PREVIOUS': {
            // First sync the navigation service with current context state
            state.navigationService.setCurrentPosition(state.currentCollectionIndex, state.currentStoryIndex);
            const result = state.navigationService.navigatePrevious();
            if (result.success && result.newPosition) {
                return {
                    ...state,
                    currentCollectionIndex: result.newPosition.collectionIndex,
                    currentStoryIndex: result.newPosition.storyIndex,
                    progress: state.navigationService.calculateProgress(),
                    error: undefined
                };
            }
            return {
                ...state,
                error: result.error
            };
        }

        case 'JUMP_TO_STORY': {
            const { collectionId, storyId } = action.payload;
            const result = state.navigationService.jumpToStory(collectionId, storyId);
            if (result.success && result.newPosition) {
                // Sync the navigation service position
                state.navigationService.setCurrentPosition(
                    result.newPosition.collectionIndex,
                    result.newPosition.storyIndex
                );
                return {
                    ...state,
                    currentCollectionIndex: result.newPosition.collectionIndex,
                    currentStoryIndex: result.newPosition.storyIndex,
                    progress: state.navigationService.calculateProgress(),
                    error: undefined
                };
            }
            return {
                ...state,
                error: result.error
            };
        }

        case 'SET_PLAYING':
            return {
                ...state,
                isPlaying: action.payload
            };

        case 'SET_PROGRESS':
            return {
                ...state,
                progress: action.payload
            };

        case 'SET_LOADING_STATE':
            return {
                ...state,
                loadingStates: {
                    ...state.loadingStates,
                    [action.payload.storyId]: action.payload.state
                }
            };

        case 'OPEN_VIEWER':
            return {
                ...state,
                isViewerOpen: true
            };

        case 'CLOSE_VIEWER':
            return {
                ...state,
                isViewerOpen: false,
                isPlaying: false
            };

        case 'RESTORE_STATE':
            return {
                ...state,
                ...action.payload
            };

        default:
            return state;
    }
}

// Create the context
const StoryContext = createContext<StoryContextValue | undefined>(undefined);

// Provider component
export interface StoryProviderProps {
    children: ReactNode;
    persistState?: boolean; // Whether to persist state to sessionStorage
}

export function StoryProvider({ children, persistState = true }: StoryProviderProps) {
    const [state, dispatch] = useReducer(storyReducer, initialState);

    // State persistence effect
    useEffect(() => {
        if (persistState) {
            // Restore state from sessionStorage on mount
            try {
                const savedState = sessionStorage.getItem('storyViewerState');
                if (savedState) {
                    const parsedState = JSON.parse(savedState);
                    // Only restore certain parts of the state, not the entire state
                    dispatch({
                        type: 'RESTORE_STATE',
                        payload: {
                            currentCollectionIndex: parsedState.currentCollectionIndex || 0,
                            currentStoryIndex: parsedState.currentStoryIndex || 0,
                            isPlaying: false, // Always start paused
                            progress: parsedState.progress || 0
                        }
                    });
                }
            } catch (error) {
                console.warn('Failed to restore story state from sessionStorage:', error);
            }
        }
    }, [persistState]);

    // Save state to sessionStorage when it changes
    useEffect(() => {
        if (persistState && state.isViewerOpen) {
            try {
                const stateToSave = {
                    currentCollectionIndex: state.currentCollectionIndex,
                    currentStoryIndex: state.currentStoryIndex,
                    progress: state.progress,
                    collections: state.collections.map(collection => ({
                        ...collection,
                        // Convert dates to strings for JSON serialization
                        createdAt: collection.createdAt.toISOString(),
                        expiresAt: collection.expiresAt.toISOString(),
                        stories: collection.stories.map(story => ({
                            ...story,
                            createdAt: story.createdAt.toISOString()
                        }))
                    }))
                };
                sessionStorage.setItem('storyViewerState', JSON.stringify(stateToSave));
            } catch (error) {
                console.warn('Failed to save story state to sessionStorage:', error);
            }
        }
    }, [state.currentCollectionIndex, state.currentStoryIndex, state.progress, state.collections, state.isViewerOpen, persistState]);

    // Convenience methods
    const navigateNext = () => dispatch({ type: 'NAVIGATE_NEXT' });
    const navigatePrevious = () => dispatch({ type: 'NAVIGATE_PREVIOUS' });
    const jumpToStory = (collectionId: string, storyId: string) =>
        dispatch({ type: 'JUMP_TO_STORY', payload: { collectionId, storyId } });
    const setPlaying = (playing: boolean) => dispatch({ type: 'SET_PLAYING', payload: playing });
    const setProgress = (progress: number) => dispatch({ type: 'SET_PROGRESS', payload: progress });
    const setLoadingState = (storyId: string, loadingState: LoadingState) =>
        dispatch({ type: 'SET_LOADING_STATE', payload: { storyId, state: loadingState } });
    const closeViewer = () => dispatch({ type: 'CLOSE_VIEWER' });

    const openViewer = (collections: StoryCollection[], startPosition?: { collectionId: string; storyId: string }) => {
        dispatch({ type: 'SET_COLLECTIONS', payload: collections });
        if (startPosition) {
            dispatch({ type: 'JUMP_TO_STORY', payload: startPosition });
        }
        dispatch({ type: 'OPEN_VIEWER' });
    };

    const getCurrentPosition = () => state.navigationService.getCurrentPosition();
    const calculateProgress = () => state.navigationService.calculateProgress();

    const contextValue: StoryContextValue = {
        state,
        dispatch,
        navigateNext,
        navigatePrevious,
        jumpToStory,
        setPlaying,
        setProgress,
        setLoadingState,
        closeViewer,
        openViewer,
        getCurrentPosition,
        calculateProgress
    };

    return (
        <StoryContext.Provider value={contextValue}>
            {children}
        </StoryContext.Provider>
    );
}

// Custom hook to use the story context
export function useStoryContext(): StoryContextValue {
    const context = useContext(StoryContext);
    if (context === undefined) {
        throw new Error('useStoryContext must be used within a StoryProvider');
    }
    return context;
}

// Additional custom hooks for specific functionality
export function useStoryNavigation() {
    const { navigateNext, navigatePrevious, jumpToStory, getCurrentPosition } = useStoryContext();
    return { navigateNext, navigatePrevious, jumpToStory, getCurrentPosition };
}

export function useStoryPlayback() {
    const { state, setPlaying, setProgress } = useStoryContext();
    return {
        isPlaying: state.isPlaying,
        progress: state.progress,
        setPlaying,
        setProgress
    };
}

export function useStoryViewer() {
    const { state, openViewer, closeViewer } = useStoryContext();
    return {
        isViewerOpen: state.isViewerOpen,
        collections: state.collections,
        currentCollection: state.collections[state.currentCollectionIndex],
        currentStory: state.collections[state.currentCollectionIndex]?.stories[state.currentStoryIndex],
        openViewer,
        closeViewer
    };
}