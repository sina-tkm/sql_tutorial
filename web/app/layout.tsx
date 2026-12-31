import type {Metadata, Viewport} from 'next';
import {Inter, Vazirmatn} from 'next/font/google';
import {CatalogProvider} from '@/components/CatalogContext';
import {LocaleProvider} from '@/components/LocaleContext';
import {getCatalog} from '../../server/lessons';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

// Persian (the default locale) renders RTL with Vazirmatn.
const vazirmatn = Vazirmatn({
  subsets: ['arabic', 'latin'],
  variable: '--font-vazirmatn',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://ravinaa.ir'),

  title: {
    default: 'SQL Visualized — آموزش تصویری SQL',
    template: '%s — SQL Visualized',
  },

  description:
      'SQL را با دیدن رخ‌دادن آن بیاموزید: درس‌های انیمیشنی گام‌به‌گام که ردیف‌ها را فیلتر، جین و گروه‌بندی می‌کنند — و هر کوئری را در پلی‌گراوند زنده امتحان کنید.',

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },

  icons: {icon: '/favicon.svg'},

  openGraph: {
    type: 'website',
    siteName: 'SQL Visualized',
    url: 'https://ravinaa.ir',
    title: 'SQL Visualized — آموزش تصویری SQL',
    description:
        'درس‌های انیمیشنی گام‌به‌گام SQL؛ ردیف‌ها را فیلتر، جین و گروه‌بندی کنید و هر کوئری را در پلی‌گراوند زنده امتحان کنید.',

    images: [
      {
        url: '/og.png',
        width: 1200,
        height: 630,
        alt: 'SQL Visualized',
      },
    ],
  },

  twitter: {
    card: 'summary_large_image',
    title: 'SQL Visualized — آموزش تصویری SQL',
    description:
        'درس‌های انیمیشنی گام‌به‌گام SQL؛ ردیف‌ها را فیلتر، جین و گروه‌بندی کنید و هر کوئری را در پلی‌گراوند زنده امتحان کنید.',
    images: ['/og.png'],
  },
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
    <html lang="fa" dir="rtl" className={`${inter.variable} ${vazirmatn.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <LocaleProvider>
          <CatalogProvider initialCatalog={getCatalog()}>{children}</CatalogProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}