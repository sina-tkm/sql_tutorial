import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'دربارهٔ SQL Visualized',
  description:
    'SQL Visualized یک دورهٔ آموزش تصویری SQL است: هر کوئری را گام‌به‌گام روی داده‌های نمونه ببینید و در پلی‌گراوند زنده اجرا کنید.',
  alternates: { canonical: '/about' },
  openGraph: {
    title: 'دربارهٔ SQL Visualized',
    description:
      'دورهٔ آموزش تصویری SQL با درس‌های انیمیشنی گام‌به‌گام و پلی‌گراوند زنده.',
    url: '/about',
    type: 'website',
    images: [
      {
        url: '/og.png',
        width: 1200,
        height: 630,
        alt: 'SQL Visualized',
      },
    ],
  },
};

export default function AboutPage() {
  return (
    <main style={{ maxWidth: 760, margin: '0 auto', padding: '48px 20px', lineHeight: 1.9 }}>
      <h1>دربارهٔ SQL Visualized</h1>
      <p>
        SQL Visualized یک دورهٔ آموزش تصویری SQL است. به‌جای خواندن متن خشک،
        هر کوئری را مرحله‌به‌مرحله روی داده‌های نمونه می‌بینید: ردیف‌ها
        فیلتر، جین و گروه‌بندی می‌شوند و تغییر هر عبارت در جدول مشخص است.
      </p>
      <h2>روش آموزش</h2>
      <p>
        هر درس با یک مثال واقعی روی داده‌های نمونه آغاز می‌شود، کوئری را
        گام‌به‌گام روی جدول پیمایش می‌کند و در پایان با یک تمرین «خودتان
        امتحان کنید» تمام می‌شود که کوئری را روی یک پایگاه‌دادهٔ نمونهٔ تازه
        اجرا می‌کنید. در حال حاضر ۲۵ درس در ۶ دستهٔ مبانی، تجمیع، جین‌ها،
        تغییر داده‌ها، اسکیما و پیشرفته ارائه می‌شود.
      </p>
      <h2>چرا تصویری؟</h2>
      <p>
        بسیاری از مفاهیم SQL — مثل تفاوت INNER و LEFT JOIN یا عملکرد
        GROUP BY و HAVING — با خواندن تعریف به‌خوبی درک نمی‌شوند. دیدنِ
        اینکه دقیقاً کدام ردیف‌ها انتخاب، کنار هم گذاشته یا کنار گذاشته
        می‌شوند، این مفاهیم را ملموس می‌کند.
      </p>
      <p>
        <Link href="/">مشاهدهٔ درس‌ها</Link>
      </p>
    </main>
  );
}
