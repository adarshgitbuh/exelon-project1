import { Metadata } from 'next';
import { getStoryItem } from '@/data/sampleStories';
import { metadataService } from '@/services/metadata';
import { convertToNextMetadata } from '@/utils/metadata';

interface StoryLayoutProps {
    params: Promise<{
        collectionId: string;
        storyId: string;
    }>;
    children: React.ReactNode;
}

export async function generateMetadata({ params }: StoryLayoutProps): Promise<Metadata> {
    const { collectionId, storyId } = await params;
    const storyData = getStoryItem(collectionId, storyId);

    if (!storyData) {
        return {
            title: 'Story Not Found',
            description: 'The requested story could not be found.',
        };
    }

    const { collection, index } = storyData;
    const storyMetaTags = metadataService.generateStoryCollectionMetadata(collection, index);
    return convertToNextMetadata(storyMetaTags);
}

export default function StoryLayout({ children }: { children: React.ReactNode }) {
    return children;
}