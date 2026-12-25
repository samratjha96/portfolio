// ABOUTME: Pre-renders React SPA pages to static HTML for SEO
// ABOUTME: Runs after vite build, uses Puppeteer to capture rendered HTML

import puppeteer from "puppeteer";
import { createServer } from "http";
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from "fs";
import { join, dirname, resolve, sep } from "path";
import { fileURLToPath } from "url";
import { SITE_URL } from "../src/data/site.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DIST_DIR = resolve(__dirname, "../dist");
const HOST = "127.0.0.1";
const PORT = 45678;

// Get blog slugs from the posts directory
function getBlogSlugs() {
  const postsDir = join(__dirname, "../src/blog/posts");
  if (!existsSync(postsDir)) return [];

  return readdirSync(postsDir)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => file.replace(".mdx", ""));
}

// Routes to prerender (trailing slashes match canonical URLs and avoid Apache directory redirects)
const routes = ["/", "/blog/", ...getBlogSlugs().map((slug) => `/blog/${slug}/`)];

// Simple static file server. Keep the un-prerendered index.html in memory so
// writing dist/index.html for "/" does not pollute subsequent SPA routes.
function startServer(indexTemplate) {
  return new Promise((resolveServer) => {
    const server = createServer((req, res) => {
      let decodedPath;
      try {
        const url = new URL(req.url || "/", `http://${HOST}:${PORT}`);
        decodedPath = decodeURIComponent(url.pathname);
      } catch {
        res.statusCode = 400;
        res.end("Bad request");
        return;
      }

      const filePath = resolve(
        DIST_DIR,
        decodedPath === "/" ? "index.html" : decodedPath.replace(/^\/+/, "")
      );
      if (filePath !== DIST_DIR && !filePath.startsWith(DIST_DIR + sep)) {
        res.statusCode = 403;
        res.end("Forbidden");
        return;
      }

      // For SPA routes, serve the clean Vite index.html template
      if (decodedPath === "/" || !existsSync(filePath) || !filePath.includes(".")) {
        res.setHeader("Content-Type", "text/html");
        res.end(indexTemplate);
        return;
      }

      try {
        const content = readFileSync(filePath);
        const ext = filePath.split(".").pop();
        const contentTypes = {
          html: "text/html",
          js: "application/javascript",
          css: "text/css",
          svg: "image/svg+xml",
          png: "image/png",
          jpg: "image/jpeg",
          webp: "image/webp",
          woff2: "font/woff2",
          json: "application/json",
        };
        res.setHeader("Content-Type", contentTypes[ext] || "application/octet-stream");
        res.end(content);
      } catch {
        res.statusCode = 404;
        res.end("Not found");
      }
    });

    server.listen(PORT, HOST, () => resolveServer(server));
  });
}

async function checkHead(page, route, html = null) {
  const { canonical, markdownAlternates, duplicates, jsonLdErrors, jsonLdCount } =
    await page.evaluate((source) => {
      const doc = source === null ? document : new DOMParser().parseFromString(source, "text/html");
      const canonical = [];
      const markdownAlternates = [];
      const duplicates = new Set();
      const seen = new Set();
      for (const el of doc.head.querySelectorAll("title, link, meta")) {
        let key;
        if (el.localName === "title") key = "title";
        if (el.getAttribute("rel")?.toLowerCase() === "canonical") {
          key = "canonical";
          canonical.push(el.getAttribute("href"));
        }
        if (
          el.getAttribute("rel")?.toLowerCase() === "alternate" &&
          el.getAttribute("type")?.toLowerCase() === "text/markdown"
        ) {
          key = "alternate:text/markdown";
          markdownAlternates.push(el.getAttribute("href"));
        }
        if (el.localName === "meta") {
          const names = [el.getAttribute("name"), el.getAttribute("property")];
          key = names
            .map((value) => value?.toLowerCase())
            .find(
              (value) =>
                value === "description" || value?.startsWith("og:") || value?.startsWith("twitter:")
            );
        }
        if (!key) continue;
        if (seen.has(key)) duplicates.add(key);
        seen.add(key);
      }

      const jsonLdScripts = [...doc.querySelectorAll('script[type="application/ld+json"]')];
      const jsonLdErrors = [];
      for (const script of jsonLdScripts) {
        try {
          const parsed = JSON.parse(script.textContent || "");
          if (parsed["@context"] !== "https://schema.org") {
            jsonLdErrors.push("unexpected @context");
          }
          if (!parsed["@type"] && !Array.isArray(parsed["@graph"])) {
            jsonLdErrors.push("missing @type or @graph");
          }
        } catch (err) {
          jsonLdErrors.push(err.message);
        }
      }

      return {
        canonical,
        markdownAlternates,
        duplicates: [...duplicates],
        jsonLdErrors,
        jsonLdCount: jsonLdScripts.length,
      };
    }, html);

  if (duplicates.length)
    throw new Error(`Duplicate metadata on ${route}: ${duplicates.join(", ")}`);
  const expected = route === "/404.html" ? [] : [`${SITE_URL}${route}`];
  if (canonical.length !== expected.length || canonical[0] !== expected[0]) {
    throw new Error(
      `Prerender canonical mismatch on ${route}: expected [${expected}], got [${canonical}]`
    );
  }
  const expectedMd = route === "/404.html" ? [] : [`${SITE_URL}${route}index.md`];
  if (markdownAlternates.length !== expectedMd.length || markdownAlternates[0] !== expectedMd[0]) {
    throw new Error(
      `Markdown alternate mismatch on ${route}: expected [${expectedMd}], got [${markdownAlternates}]`
    );
  }
  if (jsonLdErrors.length) {
    throw new Error(`Invalid JSON-LD on ${route}: ${jsonLdErrors.join("; ")}`);
  }
  if (route !== "/404.html" && jsonLdCount === 0) {
    throw new Error(`Missing JSON-LD structured data on ${route}`);
  }
}

function checkGeneratedArtifacts() {
  const required = [
    "robots.txt",
    "sitemap.xml",
    "llms.txt",
    "llms-full.txt",
    "rss.xml",
    "feed.json",
    "_headers",
    "index.md",
    "ai/index.md",
    "learn/index.md",
    "blog/index.md",
    ...getBlogSlugs().map((slug) => `blog/${slug}/index.md`),
  ];

  for (const rel of required) {
    const filePath = join(DIST_DIR, rel);
    if (!existsSync(filePath)) {
      throw new Error(`Missing generated dist artifact: ${rel}`);
    }
    const content = readFileSync(filePath, "utf8").trim();
    if (!content) {
      throw new Error(`Empty generated dist artifact: ${rel}`);
    }
  }

  const feed = JSON.parse(readFileSync(join(DIST_DIR, "feed.json"), "utf8"));
  if (!Array.isArray(feed.items) || feed.items.length !== getBlogSlugs().length) {
    throw new Error(`feed.json item count mismatch: got ${feed.items?.length}`);
  }
  const llmsTxt = readFileSync(join(DIST_DIR, "llms.txt"), "utf8");
  if (llmsTxt.includes("User-Agent:")) {
    throw new Error("llms.txt contains stray robots.txt directives");
  }
}

async function prerender() {
  console.log("Starting prerender...");
  console.log(`Routes to prerender: ${routes.length}`);

  const indexTemplate = readFileSync(join(DIST_DIR, "index.html"));
  const server = await startServer(indexTemplate);
  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    for (const route of routes) {
      console.log(`Prerendering: ${route}`);

      const page = await browser.newPage();
      await page.bringToFront();

      // Block external requests and non-essential assets so third-party scripts
      // (Umami, YouTube) don't slow down prerender or leak into static HTML.
      await page.setRequestInterception(true);
      page.on("request", (req) => {
        const type = req.resourceType();
        if (
          !req.url().startsWith(`http://${HOST}:${PORT}`) ||
          ["image", "font", "media"].includes(type)
        ) {
          req.abort();
        } else {
          req.continue();
        }
      });

      await page.goto(`http://${HOST}:${PORT}${route}`, {
        waitUntil: "networkidle0",
        timeout: 30000,
      });

      // React 19 hoists route metadata as part of committing the page.
      await page.waitForSelector('head link[rel="canonical"]', { timeout: 10000 });
      await page.waitForFunction(() => document.querySelector("#root")?.children.length > 0, {
        timeout: 10000,
      });
      await checkHead(page, route);

      await page.evaluate(
        (path, template) => {
          document.querySelector("#root").dataset.prerenderedRoute = path;
          // The live app must load its own player scripts and modulepreloads. Keep only
          // references from Vite's template, not the ones injected in the snapshot browser.
          const assetSelector = 'script[src], link[rel="modulepreload"]';
          const head = new DOMParser().parseFromString(template, "text/html").head;
          const url = (el) => el.getAttribute("src") ?? el.getAttribute("href");
          const templateAssets = new Set([...head.querySelectorAll(assetSelector)].map(url));
          document.head.querySelectorAll(assetSelector).forEach((el) => {
            if (!templateAssets.has(url(el))) el.remove();
          });
          document.head
            .querySelectorAll(
              'title, link[rel="canonical"], link[rel="alternate"][type="text/markdown"], meta[name]:not([name="viewport"]), meta[property]'
            )
            .forEach((el) => el.setAttribute("data-prerendered-meta", ""));
          // Client-only widgets build their own DOM after mount; a snapshot is inert without script.
          document.querySelectorAll("[data-client-only]").forEach((el) => el.replaceChildren());
        },
        route,
        indexTemplate.toString("utf8")
      );

      // Get the rendered HTML
      const html = await page.content();

      // Determine output path
      let outputPath;
      if (route === "/") {
        outputPath = join(DIST_DIR, "index.html");
      } else {
        const dir = join(DIST_DIR, route);
        if (!existsSync(dir)) {
          mkdirSync(dir, { recursive: true });
        }
        outputPath = join(dir, "index.html");
      }

      writeFileSync(outputPath, html);
      console.log(`  -> Written to: ${outputPath}`);

      await page.close();
    }

    const page = await browser.newPage();
    for (const route of ["/ai/", "/learn/", "/404.html"]) {
      const file = route.endsWith("/") ? `${route}index.html` : route;
      await checkHead(page, route, readFileSync(join(DIST_DIR, file), "utf8"));
    }
    await page.close();

    checkGeneratedArtifacts();

    console.log("\nPrerendering complete!");
  } finally {
    await browser.close();
    server.closeAllConnections?.();
    server.close();
  }
}

prerender().catch((err) => {
  console.error(err);
  process.exit(1);
});
