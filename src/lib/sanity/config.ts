export const sanityConfig = {
  projectId: import.meta.env.PUBLIC_SANITY_PROJECT_ID ?? '',
  dataset: import.meta.env.PUBLIC_SANITY_DATASET ?? 'production',
  apiVersion: '2024-01-01' as const,
};

export const isSanityConfigured = Boolean(sanityConfig.projectId);

/** Token with read access (Viewer). Used at build time for published content. */
export const sanityReadToken =
  import.meta.env.SANITY_API_READ_TOKEN ?? import.meta.env.SANITY_API_TOKEN ?? '';

/** Token with draft read — required for preview mode only. Never expose as PUBLIC_. */
export const sanityPreviewToken = import.meta.env.SANITY_API_PREVIEW_TOKEN ?? '';

export const sanityPreviewSecret = import.meta.env.SANITY_PREVIEW_SECRET ?? '';
