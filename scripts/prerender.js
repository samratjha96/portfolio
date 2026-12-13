// ABOUTME: Pre-renders React SPA pages to static HTML for SEO
// ABOUTME: Runs after vite build, uses Puppeteer to capture rendered HTML

import puppeteer from "puppeteer";
import { createServer } from "http";
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DIST_DIR = join(__dirname, "../dist");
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
  return new Promise((resolve) => {
    const server = createServer((req, res) => {
      let filePath = join(DIST_DIR, req.url === "/" ? "index.html" : req.url);

      // For SPA routes, serve the clean Vite index.html template
      if (req.url === "/" || !existsSync(filePath) || !filePath.includes(".")) {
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
          json: "application/json",
        };
        res.setHeader("Content-Type", contentTypes[ext] || "application/octet-stream");
        res.end(content);
      } catch {
        res.statusCode = 404;
        res.end("Not found");
      }
    });

    server.listen(PORT, () => resolve(server));
  });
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
        if (!req.url().startsWith(`http://localhost:${PORT}`) || ["image", "font", "media"].includes(type)) {
          req.abort();
        } else {
          req.continue();
        }
      });

      await page.goto(`http://localhost:${PORT}${route}`, {
        waitUntil: "networkidle0",
        timeout: 30000,
      });

      // Wait for React to mount content and, on blog routes, for react-helmet-async
      // to flush head tags (it commits via requestAnimationFrame).
      await page.waitForFunction(() => document.querySelector("#root")?.children.length > 0, {
        timeout: 10000,
      });
      if (route.startsWith("/blog")) {
        await page.waitForSelector('link[rel="canonical"][data-rh="true"]', { timeout: 10000 });
      }
      await new Promise((resolve) => setTimeout(resolve, 250));

      // Remove static index.html meta tags that react-helmet-async has overridden.
      // Helmet appends tags with data-rh="true" but doesn't remove the static ones,
      // causing duplicate description, canonical, og:url, etc. on every page.
      await page.evaluate(() => {
        const rhElements = document.querySelectorAll("[data-rh]");
        if (rhElements.length === 0) return;

        const overriddenNames = new Set();
        const overriddenProperties = new Set();
        let hasCanonical = false;

        rhElements.forEach((el) => {
          const name = el.getAttribute("name");
          const property = el.getAttribute("property");
          const rel = el.getAttribute("rel");
          if (name) overriddenNames.add(name);
          if (property) overriddenProperties.add(property);
          if (rel === "canonical") hasCanonical = true;
        });

        const toRemove = [];
        document.head.querySelectorAll("meta, link").forEach((el) => {
          if (el.hasAttribute("data-rh")) return;
          const name = el.getAttribute("name");
          const property = el.getAttribute("property");
          const rel = el.getAttribute("rel");
          if (name && overriddenNames.has(name)) toRemove.push(el);
          if (property && overriddenProperties.has(property)) toRemove.push(el);
          if (rel === "canonical" && hasCanonical) toRemove.push(el);
        });

        toRemove.forEach((el) => el.remove());
      });

      // Client-only widgets build their own DOM after mount; a snapshot of it is inert without script.
      await page.evaluate(() => {
        document.querySelectorAll("[data-client-only]").forEach((el) => el.replaceChildren());
      });

      const expectedCanonical = `https://www.samratjha.com${route}`;
      const actualCanonicals = await page.evaluate(() =>
        Array.from(document.head.querySelectorAll('link[rel="canonical"]')).map((el) =>
          el.getAttribute("href"),
        ),
      );
      if (actualCanonicals.length !== 1 || actualCanonicals[0] !== expectedCanonical) {
        throw new Error(
          `Prerender canonical mismatch on ${route}: expected [${expectedCanonical}], got [${actualCanonicals.join(", ")}]`,
        );
      }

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
