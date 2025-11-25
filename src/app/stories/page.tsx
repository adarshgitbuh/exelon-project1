import { Metadata } from 'next';
import { getAllStoryCollections } from '@/data/sampleStories';
import { StoriesGrid } from '@/components/stories/StoriesGrid';

export const metadata: Metadata = {
    title: 'Stories - Stories App',
    description: 'View all available story collections from our community.',
    openGraph: {
        title: 'Stories - Stories App',
        description: 'View all available story collections from our community.',
        type: 'website',
    },
};

export default function StoriesPage() {
    const collections = getAllStoryCollections();

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-4xl mx-auto px-4">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Stories</h1>

                <StoriesGrid collections={collections} />

                {collections.length === 0 && (
                    <div className="text-center py-12">
                        <p className="text-gray-500 text-lg">No stories available at the moment.</p>
                        <p className="text-gray-400 text-sm mt-2">Check back later for new content!</p>
                    </div>
                )}
            </div>
        </div>
    );
}