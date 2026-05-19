// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
// Static output for Cloudflare Pages. Re-run dev or build after new Sanity posts (getStaticPaths).
export default defineConfig({
  site: 'https://dcxsystem.com',
  output: 'static',
  compressHTML: true,
  image: {
    domains: ['cdn.sanity.io'],
  },
  vite: {
    plugins: [tailwindcss()],
    server: {
      // Proxy to `npm run pages:dev` (wrangler on :8788) so /api/contact works during astro dev
      proxy: {
        '/api/contact': { target: 'http://127.0.0.1:8788', changeOrigin: true },
      },
    },
  },
});
