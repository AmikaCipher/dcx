import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const insights = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/insights' }),
  schema: z.object({
    title: z.string(),
    excerpt: z.string(),
    pubDate: z.coerce.date(),
    category: z.enum(['news', 'articles']),
    locale: z.enum(['en']).default('en'),
    image: z.string().optional(),
    draft: z.boolean().default(false),
    sanityId: z.string().optional(),
  }),
});

export const collections = { insights };
