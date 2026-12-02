import type { Entry } from './content';

export const flagshipOrigin = 'uranium-supply-demand';

export function flagshipEditions(entries: Entry[]) {
  const editions = new Set([flagshipOrigin]);
  // Earlier assessments precede their successors when traversing the archive in reverse.
  for (const entry of [...entries].reverse()) {
    if (entry.data.thesis?.previous && editions.has(entry.data.thesis.previous)) editions.add(entry.id);
  }
  return entries.filter(entry => editions.has(entry.id));
}
