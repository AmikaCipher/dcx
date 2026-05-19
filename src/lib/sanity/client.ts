import { createClient, type ClientConfig, type QueryParams } from '@sanity/client';
import {
  isSanityConfigured,
  sanityConfig,
  sanityPreviewToken,
  sanityReadToken,
} from './config';

export type SanityPerspective = 'published' | 'previewDrafts';

export interface SanityClientOptions {
  preview?: boolean;
}

export function createSanityClient(options: SanityClientOptions = {}) {
  const { preview = false } = options;

  if (!isSanityConfigured) {
    throw new Error('Sanity is not configured. Set PUBLIC_SANITY_PROJECT_ID in .env');
  }

  const token = preview ? sanityPreviewToken : sanityReadToken;

  const config: ClientConfig = {
    projectId: sanityConfig.projectId,
    dataset: sanityConfig.dataset,
    apiVersion: sanityConfig.apiVersion,
    useCdn: !preview && !import.meta.env.DEV,
    perspective: preview ? 'previewDrafts' : 'published',
    ...(token ? { token } : {}),
  };

  return createClient(config);
}

/** Default client for static builds — published documents only */
export const sanityClient = isSanityConfigured ? createSanityClient() : null;

export async function sanityFetch<T>(
  query: string,
  params: QueryParams = {},
  options: SanityClientOptions = {},
): Promise<T> {
  const client = createSanityClient(options);
  return client.fetch<T>(query, params);
}
