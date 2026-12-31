import type { Metadata } from 'next';
import { Home } from '@/components/Home';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

const siteJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      name: 'SQL Visualized',
      url: 'https://ravinaa.ir/',
      description:
        'SQL را با دیدن رخ‌دادن آن بیاموزید: درس‌های انیمیشنی گام‌به‌گام که ردیف‌ها را فیلتر، جین و گروه‌بندی می‌کنند — و هر کوئری را در پلی‌گراوند زنده امتحان کنید.',
      inLanguage: 'fa',
    },
    {
      '@type': 'Course',
      name: 'آموزش تصویری SQL',
      description:
        'دورهٔ آموزش SQL با درس‌های انیمیشنی گام‌به‌گام و پلی‌گراوند زنده.',
      inLanguage: 'fa',
      url: 'https://ravinaa.ir/',
      provider: {
        '@type': 'Organization',
        name: 'SQL Visualized',
        url: 'https://ravinaa.ir/',
      },
    },
  ],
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