import type { Metadata } from 'next';
import { Home } from '@/components/Home';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

const siteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'SQL Visualized',
  url: 'https://ravinaa.ir/',
  description:
    'Learn how SQL works through animated lessons. Watch rows filter, join, group and transform, then try the queries yourself in the live playground.',
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }}
      />
      <Home />
    </>
  );
}