/**
 * Compact pagination range: 1 … 4 5 6 … 100
 * siblingCount = pages shown on each side of the current page (default 1).
 */
export type PaginationItem =
  | { type: 'page'; page: number }
  | { type: 'ellipsis'; id: 'start' | 'end' };

export function getPaginationRange(
  currentPage: number,
  totalPages: number,
  siblingCount = 1,
): PaginationItem[] {
  const current = Math.min(Math.max(1, currentPage), Math.max(1, totalPages));
  const total = Math.max(1, totalPages);

  if (total <= 1) {
    return [{ type: 'page', page: 1 }];
  }

  const maxWithoutEllipsis = siblingCount * 2 + 5;
  if (total <= maxWithoutEllipsis) {
    return Array.from({ length: total }, (_, i) => ({ type: 'page' as const, page: i + 1 }));
  }

  const items: PaginationItem[] = [{ type: 'page', page: 1 }];

  const windowStart = Math.max(2, current - siblingCount);
  const windowEnd = Math.min(total - 1, current + siblingCount);

  if (windowStart > 2) {
    items.push({ type: 'ellipsis', id: 'start' });
  } else {
    for (let page = 2; page < windowStart; page += 1) {
      items.push({ type: 'page', page });
    }
  }

  for (let page = windowStart; page <= windowEnd; page += 1) {
    items.push({ type: 'page', page });
  }

  if (windowEnd < total - 1) {
    items.push({ type: 'ellipsis', id: 'end' });
  } else {
    for (let page = windowEnd + 1; page < total; page += 1) {
      items.push({ type: 'page', page });
    }
  }

  if (total > 1) {
    items.push({ type: 'page', page: total });
  }

  return items;
}
