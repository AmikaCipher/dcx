/**
 * Cloudflare Pages Function — draft preview entry (mirrors Astro /api/preview).
 * @see https://developers.cloudflare.com/pages/functions/
 */
interface Env {
  SANITY_PREVIEW_SECRET?: string;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  const url = new URL(request.url);
  const secret = url.searchParams.get('secret');

  if (!env.SANITY_PREVIEW_SECRET || secret !== env.SANITY_PREVIEW_SECRET) {
    return new Response('Invalid preview secret', { status: 401 });
  }

  const slug = url.searchParams.get('slug');
  const locale = url.searchParams.get('locale') ?? 'en';

  if (!slug) {
    return new Response('Missing slug', { status: 400 });
  }

  const target = `/preview/post/${slug}?locale=${locale}`;

  return new Response(null, {
    status: 307,
    headers: {
      Location: target,
      'Set-Cookie': 'sanity-preview=1; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=3600',
    },
  });
};
