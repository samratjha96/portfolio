// ABOUTME: Cloudflare Pages middleware for agent-native Accept: text/markdown content negotiation.
// ABOUTME: Serves pre-generated static .md twins when a client explicitly prefers text/markdown.

import { CONTENT_SIGNAL, buildDiscoveryLinkHeader } from "../src/data/site.js";

function parseQuality(params) {
  let q = 1;
  for (const param of params) {
    const [key, val] = param.trim().split("=");
    if (key?.toLowerCase() === "q" && val !== undefined) {
      const parsed = Number.parseFloat(val);
      if (!Number.isNaN(parsed)) q = Math.max(0, Math.min(1, parsed));
    }
  }
  return q;
}

export function prefersMarkdown(acceptHeader) {
  if (!acceptHeader) return false;
  let mdQuality = -1;
  let htmlBest = { spec: 0, q: 0 };

  for (const rawPart of acceptHeader.split(",")) {
    const [rawType, ...params] = rawPart.trim().split(";");
    const type = rawType.trim().toLowerCase();
    if (!type) continue;

    const q = parseQuality(params);
    if (type === "text/markdown") {
      if (q > mdQuality) mdQuality = q;
      continue;
    }

    const htmlSpec = type === "text/html" ? 3 : type === "text/*" ? 2 : type === "*/*" ? 1 : 0;
    if (
      htmlSpec > htmlBest.spec ||
      (htmlSpec === htmlBest.spec && htmlSpec > 0 && q > htmlBest.q)
    ) {
      htmlBest = { spec: htmlSpec, q };
    }
  }

  if (mdQuality <= 0) return false;
  if (mdQuality > htmlBest.q) return true;
  if (mdQuality < htmlBest.q) return false;
  return htmlBest.spec < 3;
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
  headers.set("Link", buildDiscoveryLinkHeader(mdPath));
  headers.set("Content-Signal", CONTENT_SIGNAL);

  return new Response(request.method === "HEAD" ? null : assetRes.body, {
    status: 200,
    headers,
  });
}
