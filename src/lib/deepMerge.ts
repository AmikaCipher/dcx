/**
 * Deep-merge CMS partials over a base object (arrays replace entirely).
 * `null` from Sanity clears leaf values (empty string / empty array).
 */
export function deepMerge<T extends Record<string, unknown>>(base: T, patch: Partial<T> | undefined | null): T {
  if (!patch) return base;

  const result = { ...base };

  for (const key of Object.keys(patch) as (keyof T)[]) {
    const value = patch[key];
    if (value === undefined) continue;

    const baseValue = base[key];

    if (value === null) {
      if (Array.isArray(baseValue)) {
        result[key] = [] as T[keyof T];
      } else if (typeof baseValue === 'object' && baseValue !== null && !Array.isArray(baseValue)) {
        result[key] = deepMerge(
          baseValue as Record<string, unknown>,
          {},
        ) as T[keyof T];
      } else if (typeof baseValue === 'boolean') {
        result[key] = false as T[keyof T];
      } else if (typeof baseValue === 'number') {
        result[key] = 0 as T[keyof T];
      } else {
        result[key] = '' as T[keyof T];
      }
      continue;
    }

    if (Array.isArray(value)) {
      result[key] = value as T[keyof T];
    } else if (
      typeof value === 'object' &&
      typeof baseValue === 'object' &&
      baseValue !== null &&
      !Array.isArray(baseValue)
    ) {
      result[key] = deepMerge(
        baseValue as Record<string, unknown>,
        value as Record<string, unknown>,
      ) as T[keyof T];
    } else {
      result[key] = value as T[keyof T];
    }
  }

  return result;
}
