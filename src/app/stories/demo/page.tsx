'use client';

import React, { useState } from 'react';
import { StoryProvider } from '../../../contexts/StoryContext';
import { StoryViewer } from '../../../components/stories';
import { ErrorBoundary } from '../../../components/stories/ErrorBoundary';
import { sampleStoryCollections } from '../../../data/sampleStories';

/**
 * Demo page showcasing the complete integrated story viewer
 * This demonstrates all components working together with proper error boundaries,
 * loading states, and smooth transitions.
 */
export default function StoriesDemo() {
    const [isViewerOpen, setIsViewerOpen] = useState(false);
    const [selectedCollections, setSelectedCollections] = useState(sampleStoryCollections);
    const [startPosition, setStartPosition] = useState<{ collectionId: string; storyId: string } | undefined>();

    const handleOpenViewer = (collectionId?: string, storyId?: string) => {
        if (collectionId && storyId) {
            setStartPosition({ collectionId, storyId });
        } else {
            setStartPosition(undefined);
        }
        setIsViewerOpen(true);
    };

    const handleCloseViewer = () => {
        setIsViewerOpen(false);
        setStartPosition(undefined);
    };

    return (
        <StoryProvider persistState={true}>
            <div className="min-h-screen bg-gray-100">
                {/* Header */}
                <header className="bg-white shadow-sm border-b">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex justify-between items-center py-4">
                            <h1 className="text-2xl font-bold text-gray-900">
                                Instagram Stories Demo
                            </h1>
                            <div className="text-sm text-gray-500">
                                Complete Integration Test
                            </div>
                        </div>
                    </div>
                </header>

                {/* Main Content */}
                <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <ErrorBoundary
                        fallback={
                            <div className="text-center py-12">
                                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                                    Failed to load stories demo
                                </h2>
                                <button
                                    onClick={() => window.location.reload()}
                                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                                >
                                    Reload Page
                                </button>
                            </div>
                        }
                    >
                        {/* Demo Controls */}
                        <div className="bg-white rounded-lg shadow p-6 mb-8">
                            <h2 className="text-lg font-semibold text-gray-900 mb-4">
                                Story Viewer Controls
                            </h2>
                            <div className="space-y-4">
                                <div>
                                    <button
                                        onClick={() => handleOpenViewer()}
                                        className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                                    >
                                        Open Story Viewer
                                    </button>
                                    <p className="text-sm text-gray-600 mt-2">
                                        Opens the story viewer with all available story collections
                                    </p>
                                </div>

                                <div className="border-t pt-4">
                                    <h3 className="font-medium text-gray-900 mb-3">
                                        Quick Access to Specific Stories
                                    </h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                        {selectedCollections.slice(0, 6).map((collection) => (
                                            <button
                                                key={collection.id}
                                                onClick={() => handleOpenViewer(collection.id, collection.stories[0].id)}
                                                className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-50 transition-colors text-left"
                                            >
                                                <img
                                                    src={collection.creator.avatarUrl}
                                                    alt={collection.creator.displayName}
                                                    className="w-10 h-10 rounded-full"
                                                    onError={(e) => {
                                                        const target = e.target as HTMLImageElement;
                                                        target.src = 'https://via.placeholder.com/40x40/6B7280/FFFFFF?text=' + collection.creator.displayName.charAt(0);
                                                    }}
                                                />
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center space-x-1">
                                                        <span className="font-medium text-sm truncate">
                                                            {collection.creator.displayName}
                                                        </span>
                                                        {collection.creator.isVerified && (
                                                            <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                                                                <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                                            </svg>
                                                        )}
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        {collection.stories.length} stories
                                                    </div>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Feature Overview */}
                        <div className="bg-white rounded-lg shadow p-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-4">
                                Integrated Features
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                <div className="space-y-2">
                                    <h3 className="font-medium text-gray-900">Navigation</h3>
                                    <ul className="text-sm text-gray-600 space-y-1">
                                        <li>• Tap left/right navigation</li>
                                        <li>• Swipe gesture support</li>
                                        <li>• Keyboard arrow keys</li>
                                        <li>• Smooth transitions</li>
                                    </ul>
                                </div>

                                <div className="space-y-2">
                                    <h3 className="font-medium text-gray-900">Content Display</h3>
                                    <ul className="text-sm text-gray-600 space-y-1">
                                        <li>• Image and video support</li>
                                        <li>• Loading states</li>
                                        <li>• Error handling</li>
                                        <li>• Content preloading</li>
                                    </ul>
                                </div>

                                <div className="space-y-2">
                                    <h3 className="font-medium text-gray-900">Progress Tracking</h3>
                                    <ul className="text-sm text-gray-600 space-y-1">
                                        <li>• Visual progress bars</li>
                                        <li>• Story completion tracking</li>
                                        <li>• Collection navigation</li>
                                        <li>• Auto-advance timing</li>
                                    </ul>
                                </div>

                                <div className="space-y-2">
                                    <h3 className="font-medium text-gray-900">View Tracking</h3>
                                    <ul className="text-sm text-gray-600 space-y-1">
                                        <li>• Session-based tracking</li>
                                        <li>• Viewer list display</li>
                                        <li>• View count analytics</li>
                                        <li>• Timestamp recording</li>
                                    </ul>
                                </div>

                                <div className="space-y-2">
                                    <h3 className="font-medium text-gray-900">Responsive Design</h3>
                                    <ul className="text-sm text-gray-600 space-y-1">
                                        <li>• Mobile-first approach</li>
                                        <li>• Tablet optimization</li>
                                        <li>• Desktop modal view</li>
                                        <li>• Orientation handling</li>
                                    </ul>
                                </div>

                                <div className="space-y-2">
                                    <h3 className="font-medium text-gray-900">Accessibility</h3>
                                    <ul className="text-sm text-gray-600 space-y-1">
                                        <li>• Keyboard navigation</li>
                                        <li>• Screen reader support</li>
                                        <li>• ARIA labels</li>
                                        <li>• Focus management</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </ErrorBoundary>
                </main>

                {/* Story Viewer */}
                <ErrorBoundary
                    fallback={
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
                            <div className="text-center text-white">
                                <h2 className="text-xl font-semibold mb-4">
                                    Story Viewer Error
                                </h2>
                                <p className="mb-4">Failed to load the story viewer</p>
                                <button
                                    onClick={handleCloseViewer}
                                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    }
                    resetKeys={[isViewerOpen ? 'open' : 'closed']}
                >
                    <StoryViewer
                        collections={selectedCollections}
                        isOpen={isViewerOpen}
                        onClose={handleCloseViewer}
                        startPosition={startPosition}
                        className="z-50"
                    />
                </ErrorBoundary>
            </div>
        </StoryProvider>
    );
}