import Link from 'next/link';

export default function StoryCollectionNotFound() {
    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
            <div className="text-center">
                <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
                <h2 className="text-2xl font-semibold text-gray-700 mb-4">Story Collection Not Found</h2>
                <p className="text-gray-600 mb-8 max-w-md">
                    The story collection you're looking for doesn't exist or may have expired.
                    Story collections are only available for 24 hours after being posted.
                </p>
                <div className="space-y-4">
                    <Link
                        href="/stories"
                        className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        View All Stories
                    </Link>
                    <br />
                    <Link
                        href="/"
                        className="inline-block text-blue-600 hover:text-blue-800 transition-colors"
                    >
                        Go to Home
                    </Link>
                </div>
            </div>
        </div>
    );
}