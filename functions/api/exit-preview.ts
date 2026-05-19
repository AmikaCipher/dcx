export const onRequestGet: PagesFunction = async (context) => {
  const returnTo = new URL(context.request.url).searchParams.get('returnTo') ?? '/';

  return new Response(null, {
    status: 307,
    headers: {
      Location: returnTo,
      'Set-Cookie': 'sanity-preview=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0',
    },
  });
};
