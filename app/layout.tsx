import React from "react";
import { Quicksand } from "next/font/google";
import { Providers } from "./providers";
import StructuredData from "./components/StructuredData";
import AgeVerificationDialog from "./components/AgeVerificationDialog";
import MaintenanceMode from "./components/MaintenanceMode";
import "./globals.css";
import "./index.css";
import type { Metadata, Viewport } from 'next';

const quicksand = Quicksand({ 
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#1a1a1a' }
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL('https://smutstoryfinder.ai'),
  title: {
    default: 'Smut Story Finder - AI Smut Story Generator | Free Adult Story Creator',
    template: '%s | Smut Story Finder'
  },
  description: 'Create personalized AI-generated smut stories instantly. Free smut story generator with customizable themes, characters, and settings. Safe, secure, and private adult content creation.',
  keywords: [
    'smut story generator',
    'AI smut stories',
    'adult story generator',
    'erotic story AI',
    'free smut generator',
    'AI erotica generator',
    'custom smut stories',
    'adult content creator',
    'AI story writer',
    'personalized adult stories'
  ],
  authors: [{ name: 'Smut Story Finder' }],
  creator: 'Smut Story Finder',
  publisher: 'Smut Story Finder',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://smutstoryfinder.ai',
    title: 'Smut Story Finder - AI Smut Story Generator',
    description: 'Create personalized AI-generated smut stories instantly. Free, secure, and private adult content creation.',
    siteName: 'Smut Story Finder',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Smut Story Finder - AI Story Generator',
      }
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Smut Story Finder - AI Smut Story Generator',
    description: 'Create personalized AI-generated smut stories instantly. Free, secure, and private.',
    images: ['/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  alternates: {
    canonical: 'https://smutstoryfinder.ai',
  },
  icons: {
    icon: [
      { url: '/header-logo.webp', type: 'image/webp' },
      { url: '/header-logo.webp', type: 'image/webp', sizes: '32x32' },
      { url: '/header-logo.webp', type: 'image/webp', sizes: '16x16' },
    ],
    apple: [
      { url: '/header-logo.webp', type: 'image/webp' },
    ],
    shortcut: '/header-logo.webp',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={quicksand.className} suppressHydrationWarning>
        <StructuredData />
        <MaintenanceMode />
        <Providers>
          {children}
        </Providers>
        <AgeVerificationDialog />
      </body>
    </html>
  );
}
