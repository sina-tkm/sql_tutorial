import { Router } from 'express';
import { getCatalog, getLesson } from '../lessons';
import { DEFAULT_LOCALE, type Locale } from '../lessons/types';

export const lessonsRouter = Router();

function localeOf(value: unknown): Locale {
  return value === 'en' || value === 'fa' ? value : DEFAULT_LOCALE;
}

/** GET /api/lessons?locale=en|fa — catalog grouped by category */
lessonsRouter.get('/', (req, res) => {
  res.json(getCatalog(localeOf(req.query.locale)));
});

/** GET /api/lessons/:slug?locale=en|fa — full lesson content incl. animation steps */
lessonsRouter.get('/:slug', (req, res) => {
  const lesson = getLesson(req.params.slug, localeOf(req.query.locale));
  if (!lesson) {
    res.status(404).json({ error: `Unknown lesson: ${req.params.slug}` });
    return;
  }
  res.json(lesson);
});