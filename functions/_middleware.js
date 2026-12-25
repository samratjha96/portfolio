// ABOUTME: Cloudflare Pages middleware for agent-native Accept: text/markdown content negotiation.
// ABOUTME: Serves pre-generated static .md twins when a client explicitly prefers text/markdown.

const DISCOVERY_LINK = [
  '</llms.txt>; rel="describedby"; type="text/markdown"',
  '</sitemap.xml>; rel="sitemap"; type="application/xml"',
  '</rss.xml>; rel="alternate"; type="application/rss+xml"',
  '</feed.json>; rel="alternate"; type="application/feed+json"',
].join(", ");

export function prefersMarkdown(acceptHeader) {
  if (!acceptHeader) return false;
  let mdQuality = -1;
  let htmlQuality = -1;

  for (const rawPart of acceptHeader.split(",")) {
    const [rawType, ...params] = rawPart.trim().split(";");
    const type = rawType.trim().toLowerCase();
    if (type !== "text/markdown" && type !== "text/html") continue;

    let q = 1;
    for (const param of params) {
      const [key, val] = param.trim().split("=");
      if (key?.toLowerCase() === "q" && val !== undefined) {
        const parsed = Number.parseFloat(val);
        if (!Number.isNaN(parsed)) q = parsed;
      }
    }

    if (type === "text/markdown" && q > mdQuality) mdQuality = q;
    if (type === "text/html" && q > htmlQuality) htmlQuality = q;
  }

  return mdQuality > 0 && mdQuality >= htmlQuality;
}

export function resolveMarkdownAssetPath(pathname) {
  if (!pathname || pathname.includes("..")) return null;
  const lastSegment = pathname.split("/").filter(Boolean).pop() || "";
  if (lastSegment.includes(".")) return null;
  const normalized = pathname.endsWith("/") ? pathname : `${pathname}/`;
  return `${normalized}index.md`;
}

export async function onRequest(context) {
  const { request, env } = context;
  if (request.method !== "GET" && request.method !== "HEAD") {
    return context.next();
  }

  if (!prefersMarkdown(request.headers.get("Accept"))) {
    return context.next();
  }

  const url = new URL(request.url);
  const mdPath = resolveMarkdownAssetPath(url.pathname);
  if (!mdPath || !env.ASSETS) {
    return context.next();
  }

  const assetUrl = new URL(mdPath, url.origin);
  const assetRes = await env.ASSETS.fetch(new Request(assetUrl, { method: request.method }));
  const contentType = assetRes.headers.get("Content-Type") || "";
  if (assetRes.status !== 200 || contentType.includes("text/html")) {
    return context.next();
  }

  const headers = new Headers(assetRes.headers);
  headers.set("Content-Type", "text/markdown; charset=utf-8");
  headers.set("Vary", "Accept");
  headers.set("Link", DISCOVERY_LINK);
  headers.set("Content-Signal", "ai-train=yes, search=yes, ai-input=yes");

  return new Response(request.method === "HEAD" ? null : assetRes.body, {
    status: 200,
    headers,
  });
}
