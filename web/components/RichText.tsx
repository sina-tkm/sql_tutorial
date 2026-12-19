import type { ReactNode } from 'react';

/**
 * Renders lesson prose: **bold** and `code` inline spans.
 * (The reference site uses the same minimal markdown subset.)
 */
export function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={i}>{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('`') && part.endsWith('`')) {
          return <code key={i}>{part.slice(1, -1)}</code>;
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}

export function RichTextList({ items }: { items: string[] }) {
  return (
    <>
      {items.map((t, i) => (
        <p key={i}>
          <RichText text={t} />
        </p>
      ))}
    </>
  );
}

export type { ReactNode };