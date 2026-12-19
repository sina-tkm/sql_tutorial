import { Router } from 'express';
import { getCatalog, getLesson } from '../lessons';

export const lessonsRouter = Router();

/** GET /api/lessons — catalog grouped by category */
lessonsRouter.get('/', (_req, res) => {
  res.json(getCatalog());
});

/** GET /api/lessons/:slug — full lesson content incl. animation steps */
lessonsRouter.get('/:slug', (req, res) => {
  const lesson = getLesson(req.params.slug);
  if (!lesson) {
    res.status(404).json({ error: `Unknown lesson: ${req.params.slug}` });
    return;
  }
  res.json(lesson);
});