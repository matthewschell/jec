export async function onRequestGet(context) {
  const { request, env } = context;

  if (!env.GITHUB_CLIENT_ID) {
    return new Response(
      'GitHub OAuth is not configured yet. Set GITHUB_CLIENT_ID in Cloudflare Pages Environment Variables.',
      { status: 500, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
    );
  }

  const url = new URL(request.url);
  const state = crypto.randomUUID();

  const authUrl = new URL('https://github.com/login/oauth/authorize');
  authUrl.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
  authUrl.searchParams.set('redirect_uri', `${url.origin}/api/callback`);
  authUrl.searchParams.set('scope', 'repo,user');
  authUrl.searchParams.set('state', state);

  const secureAttr = url.protocol === 'https:' ? '; Secure' : '';
  const cookie = `jec_oauth_state=${state}; HttpOnly${secureAttr}; SameSite=Lax; Path=/api/callback; Max-Age=600`;

  return new Response(null, {
    status: 302,
    headers: {
      Location: authUrl.toString(),
      'Set-Cookie': cookie,
      'Cache-Control': 'no-store',
    },
  });
}
