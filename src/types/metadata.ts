// SEO and Metadata Types

export interface OpenGraphMetadata {
    title: string;
    description: string;
    image: string;
    imageAlt: string;
    url: string;
    type: 'website' | 'article';
    siteName: string;
}

export interface TwitterMetadata {
    card: 'summary' | 'summary_large_image';
    title: string;
    description: string;
    image: string;
    imageAlt: string;
    creator?: string;
}

export interface StructuredData {
    '@context': string;
    '@type': string;
    name: string;
    description: string;
    image: string;
    url: string;
    author?: {
        '@type': string;
        name: string;
        url?: string;
    };
    datePublished?: string;
    dateModified?: string;
}

export interface StoryMetaTags {
    title: string;
    description: string;
    openGraph: OpenGraphMetadata;
    twitter: TwitterMetadata;
    structuredData: StructuredData;
    canonical?: string;
}