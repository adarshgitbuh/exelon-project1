import { Metadata } from 'next';
import { getStoryCollection } from '@/data/sampleStories';
import { metadataService } from '@/services/metadata';
import { convertToNextMetadata } from '@/utils/metadata';

interface StoryCollectionLayoutProps {
    params: Promise<{
        collectionId: string;
    }>;
    children: React.ReactNode;
}

export async function generateMetadata({ params }: StoryCollectionLayoutProps): Promise<Metadata> {
    const { collectionId } = await params;
    const collection = getStoryCollection(collectionId);

    if (!collection) {
        return {
            title: 'Story Not Found',
            description: 'The requested story collection could not be found.',
        };
    }

    const storyMetaTags = metadataService.generateCollectionOverviewMetadata(collection);
    return convertToNextMetadata(storyMetaTags);
}

export default function StoryCollectionLayout({ children }: { children: React.ReactNode }) {
    return children;
}