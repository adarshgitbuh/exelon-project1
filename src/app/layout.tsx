import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Stories App - Share Your Moments",
    template: "%s | Stories App"
  },
  description: "Share and view ephemeral stories with friends. Experience Instagram-like stories with tap navigation, progress indicators, and responsive design.",
  keywords: ["stories", "social media", "photos", "videos", "sharing", "ephemeral content"],
  authors: [{ name: "Stories App Team" }],
  creator: "Stories App",
  publisher: "Stories App",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: process.env.NEXT_PUBLIC_BASE_URL || "https://localhost:3000",
    siteName: "Stories App",
    title: "Stories App - Share Your Moments",
    description: "Share and view ephemeral stories with friends. Experience Instagram-like stories with tap navigation, progress indicators, and responsive design.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Stories App - Share Your Moments",
    description: "Share and view ephemeral stories with friends. Experience Instagram-like stories with tap navigation, progress indicators, and responsive design.",
    creator: "@storiesapp",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "white" },
    { media: "(prefers-color-scheme: dark)", color: "black" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
