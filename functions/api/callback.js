function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) cookies[key] = decodeURIComponent(val);
  }
  return cookies;
}

function renderPopupHandshake({ status, payload, origin, clearCookie }) {
  const serializedPayload = JSON.stringify(payload);
  const serializedStatus = JSON.stringify(status);
  const serializedOrigin = JSON.stringify(origin);

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Signing in to Site Editor...</title>
  <meta name="robots" content="noindex, nofollow">
</head>
<body style="font-family: system-ui, sans-serif; padding: 24px; color: #333;">
  <p>Completing GitHub sign-in...</p>
  <script>
    (function () {
      var status = ${serializedStatus};
      var payload = ${serializedPayload};
      var expectedOrigin = ${serializedOrigin};

      if (!window.opener) {
        document.body.innerHTML = '<p>Sign-in completed, but the editor window could not be reached. Please close this tab and try again.</p>';
        return;
      }

      function receiveMessage(event) {
        if (event.origin !== expectedOrigin) return;
        window.removeEventListener('message', receiveMessage, false);
        window.opener.postMessage(
          'authorization:github:' + status + ':' + JSON.stringify(payload),
          event.origin
        );
        window.close();
      }

      window.addEventListener('message', receiveMessage, false);
      window.opener.postMessage('authorizing:github', expectedOrigin);
    })();
  </script>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Set-Cookie': clearCookie,
    },
  });
}

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const secureAttr = url.protocol === 'https:' ? '; Secure' : '';
  const clearCookie = `jec_oauth_state=; HttpOnly${secureAttr}; SameSite=Lax; Path=/api/callback; Max-Age=0`;

  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
    return renderPopupHandshake({
      status: 'error',
      payload: { message: 'GitHub OAuth credentials are not configured on Cloudflare Pages.' },
      origin: url.origin,
      clearCookie,
    });
  }

  const oauthError = url.searchParams.get('error');
  if (oauthError) {
    return renderPopupHandshake({
      status: 'error',
      payload: { message: url.searchParams.get('error_description') || oauthError },
      origin: url.origin,
      clearCookie,
    });
  }

  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const cookies = parseCookies(request.headers.get('Cookie'));

  if (!code || !state || !cookies.jec_oauth_state || state !== cookies.jec_oauth_state) {
    return renderPopupHandshake({
      status: 'error',
      payload: { message: 'Invalid or expired OAuth state. Please try signing in again.' },
      origin: url.origin,
      clearCookie,
    });
  }

  try {
    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'User-Agent': 'JEC-CMS-OAuth',
      },
      body: JSON.stringify({
        client_id: env.GITHUB_CLIENT_ID,
        client_secret: env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: `${url.origin}/api/callback`,
      }),
    });

    const tokenData = await tokenRes.json();

    if (!tokenRes.ok || !tokenData.access_token) {
      return renderPopupHandshake({
        status: 'error',
        payload: {
          message: tokenData.error_description || tokenData.error || 'Failed to exchange GitHub code.',
        },
        origin: url.origin,
        clearCookie,
      });
    }

    return renderPopupHandshake({
      status: 'success',
      payload: { token: tokenData.access_token, provider: 'github' },
      origin: url.origin,
      clearCookie,
    });
  } catch (err) {
    return renderPopupHandshake({
      status: 'error',
      payload: { message: 'Unexpected error communicating with GitHub.' },
      origin: url.origin,
      clearCookie,
    });
  }
}
