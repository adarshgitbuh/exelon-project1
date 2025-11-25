'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { StoryCollection } from '@/types/stories';

interface StoriesGridProps {
    collections: StoryCollection[];
}

export function StoriesGrid({ collections }: StoriesGridProps) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {collections.map((collection) => {
                const firstStory = collection.stories[0];
                const imageUrl = firstStory.type === 'image'
                    ? firstStory.contentUrl
                    : firstStory.thumbnailUrl || '/images/default-story-preview.jpg';

                return (
                    <Link
                        key={collection.id}
                        href={`/stories/${collection.id}`}
                        className="group block bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
                    >
                        <div className="aspect-[9/16] relative bg-gray-200">
                            <Image
                                src={imageUrl}
                                alt={`${collection.creator.displayName}'s story`}
                                fill
                                className="object-cover group-hover:scale-105 transition-transform duration-200"
                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.src = 'https://via.placeholder.com/400x600/E5E7EB/9CA3AF?text=Story+Preview';
                                }}
                            />

                            {/* Story count overlay */}
                            <div className="absolute top-3 right-3 bg-black bg-opacity-60 text-white text-sm px-2 py-1 rounded-full">
                                {collection.stories.length} {collection.stories.length === 1 ? 'story' : 'stories'}
                            </div>
                        </div>

                        <div className="p-4">
                            <div className="flex items-center space-x-3">
                                <Image
                                    src={collection.creator.avatarUrl}
                                    alt={collection.creator.displayName}
                                    width={40}
                                    height={40}
                                    className="rounded-full"
                                    onError={(e) => {
                                        const target = e.target as HTMLImageElement;
                                        target.src = 'https://via.placeholder.com/40x40/6B7280/FFFFFF?text=' + collection.creator.displayName.charAt(0);
                                    }}
                                />
                                <div>
                                    <h3 className="font-semibold text-gray-900 flex items-center">
                                        {collection.creator.displayName}
                                        {collection.creator.isVerified && (
                                            <svg className="w-4 h-4 ml-1 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                            </svg>
                                        )}
                                    </h3>
                                    <p className="text-sm text-gray-500">@{collection.creator.username}</p>
                                </div>
                            </div>

                            {firstStory.metadata?.caption && (
                                <p className="mt-3 text-gray-700 text-sm line-clamp-2">
                                    {firstStory.metadata.caption}
                                </p>
                            )}

                            <p className="mt-2 text-xs text-gray-500">
                                {new Date(collection.createdAt).toLocaleDateString()}
                            </p>
                        </div>
                    </Link>
                );
            })}
        </div>
    );
}