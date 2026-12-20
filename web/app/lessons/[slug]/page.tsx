import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { LessonView } from '@/components/LessonView';
import { LESSONS, getLesson } from '../../../../server/lessons';

/** Prerender every lesson at build time (full static HTML for crawlers). */
export function generateStaticParams() {
  return LESSONS.map((l) => ({ slug: l.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const lesson = getLesson(slug);
  if (!lesson) return {};
  return {
    title: lesson.title,
    description: lesson.summary,
    alternates: { canonical: `/lessons/${lesson.id}` },
    openGraph: {
      title: lesson.title,
      description: lesson.summary,
      url: `/lessons/${lesson.id}`,
      type: 'article',
    },
  };
}

export default async function LessonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lesson = getLesson(slug);
  if (!lesson) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: lesson.title,
    description: lesson.summary,
    mainEntityOfPage: `https://ravinaa.ir/lessons/${lesson.id}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Suspense
        fallback={
          <main style={{ padding: 40 }} aria-busy="true">
            <div className="skeleton-line" style={{ width: 260, height: 30 }} />
            <div className="skeleton-line" style={{ width: '60%', height: 16, marginTop: 14 }} />
          </main>
        }
      >
        <LessonView slug={slug} initialLesson={lesson} />
      </Suspense>
    </>
  );
}