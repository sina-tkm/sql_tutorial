import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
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
      title: lesson.title,
      description: lesson.summary,
      images: ['/og.png'],
    },
  };
}

export default async function LessonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const lesson = getLesson(slug);
  if (!lesson) notFound();

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'LearningResource',
      name: lesson.title,
      description: lesson.summary,
      url: `https://ravinaa.ir/lessons/${lesson.id}`,
      inLanguage: 'fa',
      mainEntityOfPage: `https://ravinaa.ir/lessons/${lesson.id}`,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'درس‌ها',
          item: 'https://ravinaa.ir/',
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: lesson.title,
          item: `https://ravinaa.ir/lessons/${lesson.id}`,
        },
      ],
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <LessonView slug={slug} initialLesson={lesson} />
    </>
  );
}