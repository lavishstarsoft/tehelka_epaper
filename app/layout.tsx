import type { Metadata, Viewport } from 'next';
import './globals.css'; // Global styles
import Header from '@/components/Header';
import Navbar from '@/components/Navbar';
import BottomNav from '@/components/BottomNav';
import Footer from '@/components/Footer';
import Providers from '@/components/Providers';

const siteUrl = process.env.NEXTAUTH_URL || 'https://Tehelkanewsa.com';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Tehelkanews - Telugu Daily ePaper',
  description: 'Read Tehelkanews Telugu Daily ePaper online.',
  icons: {
    icon: [{ url: '/logo.png', type: 'image/png' }],
    apple: [{ url: '/logo.png', type: 'image/png' }],
  },
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Tehelkanews',
  },
  openGraph: {
    title: 'Tehelkanews - Telugu Daily ePaper',
    description: 'Read Tehelkanews Telugu Daily ePaper online.',
    images: ['/logo.png'],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Tehelkanews - Telugu Daily ePaper',
    description: 'Read Tehelkanews Telugu Daily ePaper online.',
    images: ['/logo.png'],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#1721d8',
};

import FrontendLayoutWrapper from '@/components/FrontendLayoutWrapper';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 min-h-screen flex flex-col" suppressHydrationWarning>
        <Providers>
          <FrontendLayoutWrapper
            header={<Header />}
            navbar={<Navbar />}
            footer={<Footer />}
            bottomNav={<BottomNav />}
          >
            {children}
          </FrontendLayoutWrapper>
        </Providers>
      </body>
    </html>
  );
}
