/**
 * Cloudflare Pages — server-rendered draft preview (static Astro + edge function).
 * Requires sanity-preview cookie from /api/preview
 */

interface Env {
  PUBLIC_SANITY_PROJECT_ID: string;
  PUBLIC_SANITY_DATASET?: string;
  SANITY_API_PREVIEW_TOKEN: string;
}

interface BlogPost {
  title: string;
  excerpt: string;
  publishedAt: string;
  locale: string;
  body?: unknown[];
  author?: { name?: string };
  category?: { kind?: string };
  mainImage?: { asset?: { url?: string }; alt?: string };
}

const DETAIL_QUERY = `*[_type == "blogPost" && slug.current == $slug && locale == $locale][0]{
  title, excerpt, publishedAt, locale, body,
  author->{ name },
  category->{ kind },
  mainImage { asset->{ url }, alt }
}`;

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context;
  const cookie = request.headers.get('cookie') ?? '';

  if (!cookie.includes('sanity-preview=1')) {
    return Response.redirect(new URL('/', request.url).toString(), 307);
  }

  const slug = params.slug as string;
  const url = new URL(request.url);
  const locale = url.searchParams.get('locale') ?? 'en';

  if (!env.PUBLIC_SANITY_PROJECT_ID || !env.SANITY_API_PREVIEW_TOKEN) {
    return new Response('Sanity preview not configured', { status: 500 });
  }

  const dataset = env.PUBLIC_SANITY_DATASET ?? 'production';
  const queryUrl = `https://${env.PUBLIC_SANITY_PROJECT_ID}.api.sanity.io/v2024-01-01/data/query/${dataset}`;

  const res = await fetch(queryUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.SANITY_API_PREVIEW_TOKEN}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      query: DETAIL_QUERY,
      params: { slug, locale },
      perspective: 'previewDrafts',
    }),
  });

  if (!res.ok) {
    return new Response('Failed to load draft', { status: 502 });
  }

  const json = (await res.json()) as { result: BlogPost | null };
  const post = json.result;

  if (!post) {
    return new Response('Draft not found', { status: 404 });
  }

  const date = new Date(post.publishedAt).toLocaleDateString(
    locale === 'th' ? 'th-TH' : 'en-US',
    { year: 'numeric', month: 'long', day: 'numeric' },
  );

  const imageUrl = post.mainImage?.asset?.url ?? '';
  const imageAlt = post.mainImage?.alt ?? '';

  const html = `<!DOCTYPE html>
<html lang="${locale}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>${escapeHtml(post.title)} (Preview) | DCX System</title>
  <link rel="icon" href="/logo.png" />
  <style>
    body { font-family: system-ui, sans-serif; background: #0c0b10; color: #f0edf8; margin: 0; line-height: 1.6; }
    .wrap { max-width: 42rem; margin: 0 auto; padding: 2rem 1.25rem 4rem; }
    .badge { display: inline-block; background: rgba(245,166,35,.2); color: #f5a623; padding: .25rem .75rem; border-radius: 999px; font-size: .75rem; font-weight: 600; margin-bottom: 1rem; }
    a { color: #9b7bff; }
    h1 { font-size: clamp(1.75rem, 4vw, 2.5rem); line-height: 1.1; margin: 0 0 1rem; }
    .meta { color: #5a556e; font-size: .875rem; margin-bottom: 1.5rem; }
    .excerpt { font-size: 1.125rem; color: #a09ab8; margin-bottom: 2rem; }
    img.cover { width: 100%; border-radius: 1rem; margin-bottom: 2rem; }
    .exit { margin-top: 2rem; }
  </style>
</head>
<body>
  <div class="wrap">
    <span class="badge">Draft preview</span>
    <p><a href="/api/exit-preview">Exit preview</a></p>
    ${post.category?.kind ? `<p style="text-transform:uppercase;font-size:.7rem;letter-spacing:.15em;color:#9b7bff">${escapeHtml(post.category.kind)}</p>` : ''}
    <h1>${escapeHtml(post.title)}</h1>
    <p class="meta">${escapeHtml(date)}${post.author?.name ? ` · ${escapeHtml(post.author.name)}` : ''}</p>
    ${imageUrl ? `<img class="cover" src="${escapeHtml(imageUrl)}" alt="${escapeHtml(imageAlt)}" width="1200" height="630" />` : ''}
    <p class="excerpt">${escapeHtml(post.excerpt)}</p>
    <p style="color:#5a556e;font-size:.875rem">Full portable text body renders in Astro dev preview. Deploy with Studio preview URL for metadata check.</p>
    <p class="exit"><a href="/api/exit-preview">← Back to site</a></p>
</body>
</html>`;

  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
};

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
