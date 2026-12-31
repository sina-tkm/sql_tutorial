import type { MetadataRoute } from 'next';
import { LESSONS } from '../../server/lessons';

const BASE = 'https://ravinaa.ir';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${BASE}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${BASE}/about`, changeFrequency: 'monthly', priority: 0.6 },
    ...LESSONS.map((l) => ({
      url: `${BASE}/lessons/${l.id}`,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
  ];
}