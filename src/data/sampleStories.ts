import { StoryCollection, StoryCreator, StoryItem } from '@/types/stories';

// Sample creators with diverse profiles using placeholder images
const creators: StoryCreator[] = [
    {
        id: 'user1',
        username: 'johndoe',
        displayName: 'John Doe',
        avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
        isVerified: true
    },
    {
        id: 'user2',
        username: 'janesmith',
        displayName: 'Jane Smith',
        avatarUrl: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
        isVerified: false
    },
    {
        id: 'user3',
        username: 'mikejohnson',
        displayName: 'Mike Johnson',
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
        isVerified: true
    },
    {
        id: 'user4',
        username: 'sarahwilson',
        displayName: 'Sarah Wilson',
        avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
        isVerified: false
    },
    {
        id: 'user5',
        username: 'alexchen',
        displayName: 'Alex Chen',
        avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
        isVerified: true
    },
    {
        id: 'user6',
        username: 'emilydavis',
        displayName: 'Emily Davis',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face',
        isVerified: false
    },
    {
        id: 'user7',
        username: 'davidbrown',
        displayName: 'David Brown',
        avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&h=150&fit=crop&crop=face',
        isVerified: true
    },
    {
        id: 'user8',
        username: 'lisagarcia',
        displayName: 'Lisa Garcia',
        avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
        isVerified: false
    }
];

// Sample story items with diverse content types and durations
const sampleStoryItems: StoryItem[] = [
    // John Doe's stories - Travel & Lifestyle
    {
        id: 'story1',
        type: 'image',
        contentUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=150&h=200&fit=crop',
        duration: 5000,
        createdAt: new Date('2024-01-15T10:00:00Z'),
        metadata: {
            caption: 'Beautiful sunset at the beach! 🌅',
            location: 'Malibu Beach, CA',
            tags: ['sunset', 'beach', 'nature', 'travel'],
            mentions: []
        }
    },
    {
        id: 'story2',
        type: 'image',
        contentUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=150&h=200&fit=crop',
        duration: 15000,
        createdAt: new Date('2024-01-15T12:30:00Z'),
        metadata: {
            caption: 'Amazing street performance downtown 🎵',
            location: 'Downtown LA',
            tags: ['music', 'street', 'performance', 'entertainment'],
            mentions: ['@streetmusician']
        }
    },
    {
        id: 'story3',
        type: 'image',
        contentUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=150&h=200&fit=crop',
        duration: 4000,
        createdAt: new Date('2024-01-15T15:45:00Z'),
        metadata: {
            caption: 'Coffee break ☕',
            location: 'Local Coffee Shop',
            tags: ['coffee', 'break', 'lifestyle'],
            mentions: []
        }
    },
    {
        id: 'story4',
        type: 'image',
        contentUrl: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=400&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=150&h=200&fit=crop',
        duration: 8000,
        createdAt: new Date('2024-01-15T18:20:00Z'),
        metadata: {
            caption: 'Quick city tour! 🏙️',
            location: 'Los Angeles, CA',
            tags: ['city', 'tour', 'travel', 'urban'],
            mentions: []
        }
    },

    // Jane Smith's stories - Fitness & Health
    {
        id: 'story5',
        type: 'image',
        contentUrl: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=150&h=200&fit=crop',
        duration: 5000,
        createdAt: new Date('2024-01-16T09:15:00Z'),
        metadata: {
            caption: 'Morning workout session 💪',
            location: 'Fitness Center',
            tags: ['workout', 'fitness', 'morning', 'health'],
            mentions: []
        }
    },
    {
        id: 'story6',
        type: 'image',
        contentUrl: 'https://images.unsplash.com/photo-1506629905607-0b9f3e4f2b63?w=400&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1506629905607-0b9f3e4f2b63?w=150&h=200&fit=crop',
        duration: 20000,
        createdAt: new Date('2024-01-16T10:30:00Z'),
        metadata: {
            caption: 'New yoga routine - try it out! 🧘‍♀️',
            location: 'Home Studio',
            tags: ['yoga', 'fitness', 'wellness', 'tutorial'],
            mentions: []
        }
    },
    {
        id: 'story7',
        type: 'image',
        contentUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=150&h=200&fit=crop',
        duration: 6000,
        createdAt: new Date('2024-01-16T12:00:00Z'),
        metadata: {
            caption: 'Healthy lunch prep 🥗',
            location: 'Home Kitchen',
            tags: ['healthy', 'food', 'meal-prep', 'nutrition'],
            mentions: []
        }
    },

    // Mike Johnson's stories - Food & Cooking
    {
        id: 'story8',
        type: 'image',
        contentUrl: 'https://images.unsplash.com/photo-1551782450-17144efb9c50?w=400&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1551782450-17144efb9c50?w=150&h=200&fit=crop',
        duration: 25000,
        createdAt: new Date('2024-01-16T14:20:00Z'),
        metadata: {
            caption: 'Cooking my favorite pasta recipe 🍝',
            location: 'Home Kitchen',
            tags: ['cooking', 'pasta', 'recipe', 'italian'],
            mentions: []
        }
    },
    {
        id: 'story9',
        type: 'image',
        contentUrl: 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=400&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=150&h=200&fit=crop',
        duration: 4500,
        createdAt: new Date('2024-01-16T16:45:00Z'),
        metadata: {
            caption: 'Fresh ingredients from the market 🥕',
            location: 'Farmers Market',
            tags: ['fresh', 'ingredients', 'market', 'organic'],
            mentions: []
        }
    },
    {
        id: 'story10',
        type: 'image',
        contentUrl: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=400&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=150&h=200&fit=crop',
        duration: 12000,
        createdAt: new Date('2024-01-16T19:30:00Z'),
        metadata: {
            caption: 'Dessert time! Homemade tiramisu 🍰',
            location: 'Home Kitchen',
            tags: ['dessert', 'tiramisu', 'homemade', 'sweet'],
            mentions: []
        }
    },

    // Sarah Wilson's stories - Art & Design
    {
        id: 'story11',
        type: 'image',
        contentUrl: 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=400&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=150&h=200&fit=crop',
        duration: 7000,
        createdAt: new Date('2024-01-17T11:00:00Z'),
        metadata: {
            caption: 'Working on a new painting 🎨',
            location: 'Art Studio',
            tags: ['art', 'painting', 'creative', 'studio'],
            mentions: []
        }
    },
    {
        id: 'story12',
        type: 'image',
        contentUrl: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=400&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=150&h=200&fit=crop',
        duration: 18000,
        createdAt: new Date('2024-01-17T14:15:00Z'),
        metadata: {
            caption: 'Time-lapse of my latest artwork ✨',
            location: 'Art Studio',
            tags: ['art', 'timelapse', 'creative', 'process'],
            mentions: []
        }
    },

    // Alex Chen's stories - Technology & Gaming
    {
        id: 'story13',
        type: 'image',
        contentUrl: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=150&h=200&fit=crop',
        duration: 5500,
        createdAt: new Date('2024-01-17T16:30:00Z'),
        metadata: {
            caption: 'New setup is finally complete! 💻',
            location: 'Home Office',
            tags: ['tech', 'setup', 'gaming', 'workspace'],
            mentions: []
        }
    },
    {
        id: 'story14',
        type: 'image',
        contentUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=150&h=200&fit=crop',
        duration: 30000,
        createdAt: new Date('2024-01-17T20:00:00Z'),
        metadata: {
            caption: 'Epic gaming session highlights! 🎮',
            location: 'Home Office',
            tags: ['gaming', 'highlights', 'esports', 'fun'],
            mentions: ['@gamingbuddy']
        }
    },

    // Emily Davis's stories - Nature & Photography
    {
        id: 'story15',
        type: 'image',
        contentUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=150&h=200&fit=crop',
        duration: 6000,
        createdAt: new Date('2024-01-18T08:00:00Z'),
        metadata: {
            caption: 'Morning hike in the mountains 🏔️',
            location: 'Mountain Trail',
            tags: ['hiking', 'nature', 'mountains', 'adventure'],
            mentions: []
        }
    },
    {
        id: 'story16',
        type: 'image',
        contentUrl: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=150&h=200&fit=crop',
        duration: 10000,
        createdAt: new Date('2024-01-18T10:30:00Z'),
        metadata: {
            caption: 'Wildlife spotted on the trail! 🦌',
            location: 'Mountain Trail',
            tags: ['wildlife', 'nature', 'photography', 'animals'],
            mentions: []
        }
    },

    // David Brown's stories - Music & Performance
    {
        id: 'story17',
        type: 'image',
        contentUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=150&h=200&fit=crop',
        duration: 22000,
        createdAt: new Date('2024-01-18T15:45:00Z'),
        metadata: {
            caption: 'Rehearsing for tonight\'s show 🎸',
            location: 'Music Studio',
            tags: ['music', 'rehearsal', 'guitar', 'performance'],
            mentions: ['@bandmate1', '@bandmate2']
        }
    },
    {
        id: 'story18',
        type: 'image',
        contentUrl: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=400&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=150&h=200&fit=crop',
        duration: 5000,
        createdAt: new Date('2024-01-18T21:00:00Z'),
        metadata: {
            caption: 'What a crowd tonight! 🎤',
            location: 'Concert Venue',
            tags: ['concert', 'live', 'music', 'audience'],
            mentions: []
        }
    },

    // Lisa Garcia's stories - Fashion & Style
    {
        id: 'story19',
        type: 'image',
        contentUrl: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=400&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=150&h=200&fit=crop',
        duration: 4000,
        createdAt: new Date('2024-01-19T12:00:00Z'),
        metadata: {
            caption: 'Today\'s outfit inspiration 👗',
            location: 'Fashion District',
            tags: ['fashion', 'style', 'outfit', 'inspiration'],
            mentions: []
        }
    },
    {
        id: 'story20',
        type: 'image',
        contentUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=600&fit=crop',
        thumbnailUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=150&h=200&fit=crop',
        duration: 16000,
        createdAt: new Date('2024-01-19T16:30:00Z'),
        metadata: {
            caption: 'Behind the scenes at the photoshoot 📸',
            location: 'Photo Studio',
            tags: ['photoshoot', 'fashion', 'behind-the-scenes', 'modeling'],
            mentions: ['@photographer']
        }
    }
];

// Sample story collections with varied content and creators
export const sampleStoryCollections: StoryCollection[] = [
    {
        id: 'collection1',
        creator: creators[0], // John Doe - Travel & Lifestyle
        stories: [sampleStoryItems[0], sampleStoryItems[1], sampleStoryItems[2], sampleStoryItems[3]],
        createdAt: new Date('2024-01-15T10:00:00Z'),
        expiresAt: new Date('2024-01-16T10:00:00Z')
    },
    {
        id: 'collection2',
        creator: creators[1], // Jane Smith - Fitness & Health
        stories: [sampleStoryItems[4], sampleStoryItems[5], sampleStoryItems[6]],
        createdAt: new Date('2024-01-16T09:15:00Z'),
        expiresAt: new Date('2024-01-17T09:15:00Z')
    },
    {
        id: 'collection3',
        creator: creators[2], // Mike Johnson - Food & Cooking
        stories: [sampleStoryItems[7], sampleStoryItems[8], sampleStoryItems[9]],
        createdAt: new Date('2024-01-16T14:20:00Z'),
        expiresAt: new Date('2024-01-17T14:20:00Z')
    },
    {
        id: 'collection4',
        creator: creators[3], // Sarah Wilson - Art & Design
        stories: [sampleStoryItems[10], sampleStoryItems[11]],
        createdAt: new Date('2024-01-17T11:00:00Z'),
        expiresAt: new Date('2024-01-18T11:00:00Z')
    },
    {
        id: 'collection5',
        creator: creators[4], // Alex Chen - Technology & Gaming
        stories: [sampleStoryItems[12], sampleStoryItems[13]],
        createdAt: new Date('2024-01-17T16:30:00Z'),
        expiresAt: new Date('2024-01-18T16:30:00Z')
    },
    {
        id: 'collection6',
        creator: creators[5], // Emily Davis - Nature & Photography
        stories: [sampleStoryItems[14], sampleStoryItems[15]],
        createdAt: new Date('2024-01-18T08:00:00Z'),
        expiresAt: new Date('2024-01-19T08:00:00Z')
    },
    {
        id: 'collection7',
        creator: creators[6], // David Brown - Music & Performance
        stories: [sampleStoryItems[16], sampleStoryItems[17]],
        createdAt: new Date('2024-01-18T15:45:00Z'),
        expiresAt: new Date('2024-01-19T15:45:00Z')
    },
    {
        id: 'collection8',
        creator: creators[7], // Lisa Garcia - Fashion & Style
        stories: [sampleStoryItems[18], sampleStoryItems[19]],
        createdAt: new Date('2024-01-19T12:00:00Z'),
        expiresAt: new Date('2024-01-20T12:00:00Z')
    }
];

/**
 * Get story collection by ID
 */
export function getStoryCollection(collectionId: string): StoryCollection | null {
    return sampleStoryCollections.find(collection => collection.id === collectionId) || null;
}

/**
 * Get story item by collection ID and story ID
 */
export function getStoryItem(collectionId: string, storyId: string): { collection: StoryCollection; story: StoryItem; index: number } | null {
    const collection = getStoryCollection(collectionId);
    if (!collection) return null;

    const storyIndex = collection.stories.findIndex(story => story.id === storyId);
    if (storyIndex === -1) return null;

    return {
        collection,
        story: collection.stories[storyIndex],
        index: storyIndex
    };
}

/**
 * Get all available story collections
 */
export function getAllStoryCollections(): StoryCollection[] {
    return sampleStoryCollections;
}

/**
 * Get story collections by creator ID
 */
export function getStoryCollectionsByCreator(creatorId: string): StoryCollection[] {
    return sampleStoryCollections.filter(collection => collection.creator.id === creatorId);
}

/**
 * Get all creators
 */
export function getAllCreators(): StoryCreator[] {
    return creators;
}

/**
 * Get creator by ID
 */
export function getCreator(creatorId: string): StoryCreator | null {
    return creators.find(creator => creator.id === creatorId) || null;
}

/**
 * Get random story collections for testing
 */
export function getRandomStoryCollections(count: number = 3): StoryCollection[] {
    const shuffled = [...sampleStoryCollections].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, Math.min(count, sampleStoryCollections.length));
}

/**
 * Get story collections with specific content types
 */
export function getStoryCollectionsByContentType(contentType: 'image' | 'video' | 'mixed'): StoryCollection[] {
    return sampleStoryCollections.filter(collection => {
        const hasImages = collection.stories.some(story => story.type === 'image');
        const hasVideos = collection.stories.some(story => story.type === 'video');

        switch (contentType) {
            case 'image':
                return hasImages && !hasVideos;
            case 'video':
                return hasVideos && !hasImages;
            case 'mixed':
                return hasImages && hasVideos;
            default:
                return false;
        }
    });
}

/**
 * Get stories with specific duration ranges
 */
export function getStoriesByDurationRange(minDuration: number, maxDuration: number): StoryItem[] {
    return sampleStoryItems.filter(story =>
        story.duration >= minDuration && story.duration <= maxDuration
    );
}

/**
 * Get stories by tags
 */
export function getStoriesByTag(tag: string): StoryItem[] {
    return sampleStoryItems.filter(story =>
        story.metadata?.tags.includes(tag)
    );
}

/**
 * Get verified creators
 */
export function getVerifiedCreators(): StoryCreator[] {
    return creators.filter(creator => creator.isVerified);
}

/**
 * Get unverified creators
 */
export function getUnverifiedCreators(): StoryCreator[] {
    return creators.filter(creator => !creator.isVerified);
}