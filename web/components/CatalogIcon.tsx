import {
  BookOpen,
  Box,
  Copy,
  Layers,
  Route,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';

/** Maps the icon names used by the lesson catalog to lucide components. */
const ICONS: Record<string, LucideIcon> = {
  'book-open': BookOpen,
  layers: Layers,
  route: Route,
  copy: Copy,
  box: Box,
  sparkle: Sparkles,
  sparkles: Sparkles,
};

export function CatalogIcon({ name, size = 17 }: { name: string; size?: number }) {
  const Cmp = ICONS[name] ?? BookOpen;
  return <Cmp size={size} strokeWidth={2} aria-hidden />;
}