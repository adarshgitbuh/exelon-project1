'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getStoryCollection } from '@/data/sampleStories';
import { metadataService } from '@/services/metadata';
import { createStructuredDataScript } from '@/utils/metadata';
import StoryViewer from '@/components/stories/StoryViewer';
import { StoryProvider } from '@/contexts/StoryContext';
import { StoryCollection } from '@/types/stories';

export default function StoryCollectionPage() {
    const params = useParams();
    const router = useRouter();
    const [collection, setCollection] = useState<StoryCollection | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const collectionId = params.collectionId as string;
        const foundCollection = getStoryCollection(collectionId);
        setCollection(foundCollection);
        setLoading(false);

        if (!foundCollection) {
            router.push('/stories/not-found');
        }
    }, [params.collectionId, router]);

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

    if (!collection) {
        return null;
    }

    // Generate structured data for SEO
    const storyMetaTags = metadataService.generateCollectionOverviewMetadata(collection);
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
                        storyId: collection.stories[0].id
                    }}
                />
            </StoryProvider>
        </>
    );
}