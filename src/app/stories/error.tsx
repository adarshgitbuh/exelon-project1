'use client';

import { useEffect } from 'react';
import Link from 'next/link';

interface ErrorProps {
    error: Error & { digest?: string };
    reset: () => void;
}

export default function StoriesError({ error, reset }: ErrorProps) {
    useEffect(() => {
        // Log the error to an error reporting service
        console.error('Stories page error:', error);
    }, [error]);

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
            <div className="text-center">
                <h1 className="text-6xl font-bold text-red-600 mb-4">Oops!</h1>
                <h2 className="text-2xl font-semibold text-gray-700 mb-4">Something went wrong</h2>
                <p className="text-gray-600 mb-8 max-w-md">
                    We encountered an error while loading the stories.
                    This might be a temporary issue.
                </p>
                <div className="space-y-4">
                    <button
                        onClick={reset}
                        className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors mr-4"
                    >
                        Try Again
                    </button>
                    <Link
                        href="/stories"
                        className="inline-block bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 transition-colors"
                    >
                        Back to Stories
                    </Link>
                </div>

                {process.env.NODE_ENV === 'development' && (
                    <details className="mt-8 text-left bg-red-50 p-4 rounded-lg">
                        <summary className="cursor-pointer font-semibold text-red-800">
                            Error Details (Development Only)
                        </summary>
                        <pre className="mt-2 text-sm text-red-700 whitespace-pre-wrap">
                            {error.message}
                            {error.stack && `\n\n${error.stack}`}
                        </pre>
                    </details>
                )}
            </div>
        </div>
    );
}