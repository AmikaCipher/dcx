import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { schemaTypes } from './schemas';
import { structure } from './structure';

const projectId = process.env.SANITY_STUDIO_PROJECT_ID || process.env.PUBLIC_SANITY_PROJECT_ID!;
const dataset = process.env.SANITY_STUDIO_DATASET || process.env.PUBLIC_SANITY_DATASET || 'production';

export default defineConfig({
  name: 'dcx-system',
  title: 'DCX System',
  projectId,
  dataset,
  plugins: [
    structureTool({ structure }),
    visionTool(),
  ],
  schema: { types: schemaTypes },
  document: {
    productionUrl: async (prev, { document }) => {
      const slug = (document.slug as { current?: string })?.current;
      const locale = (document.locale as string) || 'en';
      const site = process.env.SANITY_STUDIO_PREVIEW_URL || 'http://localhost:4321';
      if (!slug || document._type !== 'blogPost') return prev;
      const secret = process.env.SANITY_PREVIEW_SECRET;
      const params = new URLSearchParams({ slug, locale: 'en', type: 'blogPost' });
      if (secret) params.set('secret', secret);
      return `${site}/api/preview?${params.toString()}`;
    },
  },
});
