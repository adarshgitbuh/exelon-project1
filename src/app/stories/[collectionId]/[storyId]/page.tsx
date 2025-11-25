'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getStoryItem } from '@/data/sampleStories';
import { metadataService } from '@/services/metadata';
import { createStructuredDataScript } from '@/utils/metadata';
import StoryViewer from '@/components/stories/StoryViewer';
import { StoryProvider } from '@/contexts/StoryContext';
import { StoryCollection, StoryItem } from '@/types/stories';

export default function StoryPage() {
    const params = useParams();
    const router = useRouter();
    const [storyData, setStoryData] = useState<{ collection: StoryCollection; story: StoryItem; index: number } | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const collectionId = params.collectionId as string;
        const storyId = params.storyId as string;
        const foundStoryData = getStoryItem(collectionId, storyId);
        setStoryData(foundStoryData);
        setLoading(false);

        if (!foundStoryData) {
            router.push('/stories/not-found');
        }
    }, [params.collectionId, params.storyId, router]);

    const handleClose = () => {
        router.push('/stories');
    };

    if (loading) {
        return (
            <div className="fixed inset-0 bg-black flex items-center justify-center z-50">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                    <p className="text-white">Loading story...</p>
                </div>
            </div>
        );
    }

    if (!storyData) {
        return null;
    }

    const { collection, story, index } = storyData;

    // Generate structured data for SEO
    const storyMetaTags = metadataService.generateStoryCollectionMetadata(collection, index);
    const structuredDataProps = createStructuredDataScript(storyMetaTags);

    return (
        <>
            {/* Structured Data for SEO */}
            <script {...structuredDataProps} />

            {/* Story Viewer Component wrapped with StoryProvider */}
            <StoryProvider>
                <StoryViewer
                    collections={[collection]}
                    isOpen={true}
                    onClose={handleClose}
                    startPosition={{
                        collectionId: collection.id,
                        storyId: story.id
                    }}
                />
            </StoryProvider>
        </>
    );
}