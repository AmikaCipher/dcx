/** Estimate reading time from plain text or HTML fragments. */
export function estimateReadingMinutes(...sources: (string | undefined)[]): number {
  const plain = sources
    .filter(Boolean)
    .join(' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!plain) return 1;

  const words = plain.split(' ').length;
  return Math.max(1, Math.ceil(words / 200));
}

export function formatReadingTimeLabel(template: string, minutes: number): string {
  return template.replace('{minutes}', String(minutes));
}

/** ISO 8601 duration for schema.org (e.g. PT5M). */
export function readingDurationIso(minutes: number): string {
  return `PT${minutes}M`;
}
