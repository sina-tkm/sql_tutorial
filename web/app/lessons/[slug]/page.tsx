import { Suspense } from 'react';
import { LessonView } from '@/components/LessonView';

export default async function LessonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <Suspense
      fallback={
        <main style={{ padding: 40 }} aria-busy="true">
          <div className="skeleton-line" style={{ width: 260, height: 30 }} />
          <div className="skeleton-line" style={{ width: '60%', height: 16, marginTop: 14 }} />
        </main>
      }
    >
      <LessonView slug={slug} />
    </Suspense>
  );
}