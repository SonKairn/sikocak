export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // Direct download of the landing page file.
    if (url.pathname === '/download' || url.pathname === '/download/') {
      const assetUrl = new URL('/', url);
      const res = await env.ASSETS.fetch(new Request(assetUrl.toString(), request));
      if (!res.ok) return res;
      const headers = new Headers(res.headers);
      headers.set('Content-Disposition', 'attachment; filename="index.html"');
      headers.set('Content-Type', 'text/html; charset=utf-8');
      headers.set('Cache-Control', 'no-store');
      return new Response(res.body, { status: res.status, headers });
    }
    return env.ASSETS.fetch(request);
  },
};
