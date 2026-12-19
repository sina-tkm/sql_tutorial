import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { CatalogProvider } from '@/components/CatalogContext';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: '🗄️ SQL Visualized — Learn SQL with Animated Lessons',
  description:
    'Learn how SQL works through animated lessons: SELECT, WHERE, joins, aggregation, indexes, window functions and transactions — every query visualized step by step on real sample data, with a live playground.',
  openGraph: {
    type: 'website',
    siteName: 'SQL Visualized',
    // NOTE: when deploying, set metadataBase + absolute og:url/image to your domain —
    // social scrapers need absolute URLs.
    title: 'SQL Visualized — Learn SQL with Animated Lessons',
    description:
      'Learn how SQL works through animated lessons: every query visualized step by step on real sample data, with a live playground.',
    images: [
      {
        url: '/og.png',
        width: 1200,
        height: 630,
        alt: 'SQL Visualized: sample tables transforming step by step — rows filtered, joined and grouped by animated SQL lessons.',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SQL Visualized — Learn SQL with Animated Lessons',
    description:
      'Learn how SQL works through animated lessons: every query visualized step by step on real sample data, with a live playground.',
    images: ['/og.png'],
  },
  icons: { icon: '/favicon.svg' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fef4ec' },
    { media: '(prefers-color-scheme: dark)', color: '#1a1817' },
  ],
};

/**
 * Sets data-theme before anything is drawn (localStorage → system preference),
 * mirroring the reference site's inline head script. Runs synchronously as the
 * first element of <body>, so the first paint already has the right theme.
 */
const themeScript = `(function(){var t;try{t=localStorage.getItem('sql-visualized:theme');}catch(e){}
if(t!=='dark'&&t!=='light')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
document.documentElement.setAttribute('data-theme',t);})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <CatalogProvider>{children}</CatalogProvider>
      </body>
    </html>
  );
}