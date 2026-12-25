// ABOUTME: Generates SEO and agent-native artifacts into dist/ from src/data/site.js and MDX posts.
// ABOUTME: Outputs robots.txt, _headers, sitemap.xml, llms.txt, llms-full.txt, rss.xml, feed.json,
// ABOUTME: per-route index.md twins, and injects generated JSON-LD into static HTML pages.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  AI_CONSULTING,
  BLOG_META,
  CONTENT_SIGNAL,
  LEARN_WORKSHOPS,
  PROFILE,
  SITE_URL,
  buildAiSchema,
  buildDiscoveryLinkHeader,
  buildLearnSchema,
  experienceData,
  getVideoUrl,
  projectData,
  technologyData,
  videos,
} from "../src/data/site.js";
import { cleanMdxForMarkdown, extractFrontMatter } from "../src/utils/mdxUtils.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const POSTS_DIR = path.join(ROOT_DIR, "src/blog/posts");
const DIST_DIR = path.join(ROOT_DIR, "dist");
const JSON_LD_PLACEHOLDER = "<!-- GENERATED_JSON_LD -->";

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function isShallowGitRepo() {
  try {
    const shallow = execFileSync("git", ["rev-parse", "--is-shallow-repository"], {
      cwd: ROOT_DIR,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (shallow === "true") return true;
    const count = Number(
      execFileSync("git", ["rev-list", "--count", "HEAD"], {
        cwd: ROOT_DIR,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      }).trim()
    );
    return !Number.isFinite(count) || count <= 1;
  } catch {
    return true;
  }
}

const SHALLOW_REPO = isShallowGitRepo();

function getGitLastMod(relativePaths) {
  if (SHALLOW_REPO) return null;
  const paths = Array.isArray(relativePaths) ? relativePaths : [relativePaths];
  try {
    const output = execFileSync("git", ["log", "-1", "--format=%cs", "--", ...paths], {
      cwd: ROOT_DIR,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(output) ? output : null;
  } catch {
    return null;
  }
}

function toIsoDate(value) {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString();
}

function toRfc822Date(value) {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toUTCString();
}

function writeDistFile(relativePath, content) {
  const fullPath = path.join(DIST_DIR, relativePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content, "utf8");
}

function injectJsonLd(relativeHtmlPath, schema) {
  const fullPath = path.join(DIST_DIR, relativeHtmlPath);
  const html = fs.readFileSync(fullPath, "utf8");
  if (!html.includes(JSON_LD_PLACEHOLDER)) {
    throw new Error(`Missing ${JSON_LD_PLACEHOLDER} marker in ${relativeHtmlPath}`);
  }
  const scriptTag = `<script type="application/ld+json">${JSON.stringify(schema)}</script>`;
  fs.writeFileSync(fullPath, html.replace(JSON_LD_PLACEHOLDER, scriptTag), "utf8");
}

function loadPosts() {
  const files = fs.readdirSync(POSTS_DIR).filter((file) => file.endsWith(".mdx"));

  const posts = files.map((file) => {
    const relativePath = path.join("src/blog/posts", file);
    const raw = fs.readFileSync(path.join(POSTS_DIR, file), "utf8");
    const fm = extractFrontMatter(raw);
    const slug = path.basename(file, ".mdx");
    const markdown = cleanMdxForMarkdown(raw);
    const gitLastMod = getGitLastMod(relativePath);
    const dateIso = fm.date && /^\d{4}-\d{2}-\d{2}$/.test(fm.date) ? fm.date : null;
    const updatedIso = fm.updated && /^\d{4}-\d{2}-\d{2}$/.test(fm.updated) ? fm.updated : null;
    const verifiedModified =
      updatedIso || (gitLastMod && (!dateIso || gitLastMod > dateIso) ? gitLastMod : null);
    const lastmod = verifiedModified || dateIso;

    return {
      slug,
      url: `${SITE_URL}/blog/${slug}/`,
      mdUrl: `${SITE_URL}/blog/${slug}/index.md`,
      title: fm.title || slug,
      description: fm.description || "",
      date: fm.date || "",
      updated: fm.updated || "",
      tags: Array.isArray(fm.tags) ? fm.tags : [],
      verifiedModified,
      lastmod,
      markdown,
    };
  });

  return posts.sort((a, b) => new Date(b.date) - new Date(a.date));
}

function formatProjectLines() {
  return projectData
    .map((project) => {
      const primaryUrl = project.demo_link || project.source_code_link;
      const sourceNote =
        project.source_code_link && project.source_code_link !== primaryUrl
          ? ` ([Source](${project.source_code_link}))`
          : "";
      return `- [${project.name}](${primaryUrl}): ${project.description}${sourceNote}`;
    })
    .join("\n");
}

function formatMediaLines() {
  return videos
    .map((video) => `- [${video.name}](${getVideoUrl(video)}): ${video.description}`)
    .join("\n");
}

function buildHomeMarkdown(posts) {
  const skills = technologyData.map((item) => item.name).join(", ");
  const expLines = experienceData
    .map((role) => {
      const points = role.points.map((point) => `  - ${point}`).join("\n");
      return `- **${role.title} @ ${role.company_name}** (${role.date})\n${points}`;
    })
    .join("\n");

  const recentBlogLines = posts
    .slice(0, 5)
    .map((post) => `- [${post.title}](${post.url}) (${post.date}): ${post.description}`)
    .join("\n");

  return `# ${PROFILE.name}

> ${PROFILE.summary}

${PROFILE.bio.join("\n\n")}

- Canonical URL: ${SITE_URL}/
- GitHub: ${PROFILE.github}
- LinkedIn: ${PROFILE.linkedin}
- Contact: ${PROFILE.email}
- Booking: ${PROFILE.bookingUrl}
- Agent index: ${SITE_URL}/llms.txt
- Full corpus: ${SITE_URL}/llms-full.txt

## Core Skills

${skills}

## Experience

${expLines}

## Projects

${formatProjectLines()}

## Recent Blog Posts

${recentBlogLines}

Full archive: [Blog Index](${BLOG_META.url}) ([Markdown](${BLOG_META.url}index.md)) · [RSS](${SITE_URL}/rss.xml) · [JSON Feed](${SITE_URL}/feed.json)

## Services & Workshops

- [${AI_CONSULTING.title}](${SITE_URL}${AI_CONSULTING.path}) ([Markdown](${SITE_URL}${AI_CONSULTING.path}index.md)): ${AI_CONSULTING.summary}
- [${LEARN_WORKSHOPS.title}](${SITE_URL}${LEARN_WORKSHOPS.path}) ([Markdown](${SITE_URL}${LEARN_WORKSHOPS.path}index.md)): ${LEARN_WORKSHOPS.summary}

## Media

${formatMediaLines()}
`;
}

function buildBlogIndexMarkdown(posts) {
  const list = posts
    .map(
      (post) =>
        `- [${post.title}](${post.url}) (${post.date}): ${post.description} ([Markdown](${post.mdUrl}))`
    )
    .join("\n");

  return `# ${BLOG_META.title}

> ${BLOG_META.description}

- Canonical URL: ${BLOG_META.url}
- RSS Feed: ${SITE_URL}/rss.xml
- JSON Feed: ${SITE_URL}/feed.json
- Full Corpus: ${SITE_URL}/llms-full.txt

## Posts (${posts.length})

${list}
`;
}

function buildPostMarkdown(post) {
  const metaLines = [
    `- Canonical URL: ${post.url}`,
    `- Author: ${PROFILE.name} (${SITE_URL}/)`,
    post.date ? `- Published: ${post.date}` : null,
    post.updated ? `- Updated: ${post.updated}` : null,
    post.tags.length ? `- Tags: ${post.tags.join(", ")}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  return `# ${post.title}

> ${post.description}

${metaLines}

---

${post.markdown}
`;
}

function buildAiMarkdown() {
  const weeks = AI_CONSULTING.weeks
    .map((item) => `- **${item.week}: ${item.title}**: ${item.description}`)
    .join("\n");

  return `# ${AI_CONSULTING.title}

> ${AI_CONSULTING.summary}

- Canonical URL: ${SITE_URL}${AI_CONSULTING.path}
- Provider: ${PROFILE.name} (${PROFILE.jobTitle} @ ${PROFILE.employer.name})
- Book a Consultation: ${AI_CONSULTING.bookingUrl}
- Contact: ${PROFILE.email}

## ${AI_CONSULTING.headline}

${weeks}

## Guarantee

${AI_CONSULTING.guarantee}
`;
}

function buildLearnMarkdown() {
  const takeaways = LEARN_WORKSHOPS.takeaways.map((item) => `- ${item}`).join("\n");
  const audience = LEARN_WORKSHOPS.audience.map((item) => `- ${item}`).join("\n");

  return `# ${LEARN_WORKSHOPS.title}

> ${LEARN_WORKSHOPS.summary}

- Canonical URL: ${SITE_URL}${LEARN_WORKSHOPS.path}
- Location: ${LEARN_WORKSHOPS.location}
- Instructor: ${PROFILE.name} (${SITE_URL}/)
- Contact: ${PROFILE.email}

## What You Walk Away With

${takeaways}

## Who It's For

${audience}
`;
}

function buildLlmsTxt(posts) {
  const blogLines = posts
    .map((post) => `- [${post.title}](${post.mdUrl}): ${post.description} ([HTML](${post.url}))`)
    .join("\n");

  return `# ${PROFILE.name}

> ${PROFILE.summary}

All HTML routes support content negotiation via \`Accept: text/markdown\` and expose a clean Markdown twin at \`index.md\`.

## Core Pages

- [Home & Portfolio](${SITE_URL}/index.md): Profile, work experience, skills, projects, and media ([HTML](${SITE_URL}/))
- [Blog Index](${BLOG_META.url}index.md): Archive of ${posts.length} technical posts on AI agents, infrastructure, and software engineering ([HTML](${BLOG_META.url}))
- [AI Consulting](${SITE_URL}${AI_CONSULTING.path}index.md): ${AI_CONSULTING.summary} ([HTML](${SITE_URL}${AI_CONSULTING.path}))
- [Free AI Workshops](${SITE_URL}${LEARN_WORKSHOPS.path}index.md): ${LEARN_WORKSHOPS.summary} ([HTML](${SITE_URL}${LEARN_WORKSHOPS.path}))

## Machine-Readable Feeds & Corpus

- [Full Site Markdown Corpus](${SITE_URL}/llms-full.txt): Single-file Markdown export of the portfolio, services, and every blog post
- [RSS 2.0 Feed](${SITE_URL}/rss.xml): Syndicated blog posts in RSS format
- [JSON Feed 1.1](${SITE_URL}/feed.json): Syndicated blog posts with full Markdown text in JSON format
- [XML Sitemap](${SITE_URL}/sitemap.xml): Canonical URL index with last-modified dates

## Blog Posts

${blogLines}

## Projects

${formatProjectLines()}

## Media

${formatMediaLines()}

## Optional

- [GitHub](${PROFILE.github})
- [LinkedIn](${PROFILE.linkedin})
- [Book a Consultation](${PROFILE.bookingUrl})
- Contact: ${PROFILE.email}
`;
}

function buildLlmsFullTxt(posts, homeMd, aiMd, learnMd) {
  const postSections = posts.map((post) => buildPostMarkdown(post)).join("\n\n---\n\n");
  return `${homeMd.trim()}

---

${aiMd.trim()}

---

${learnMd.trim()}

---

# Blog Posts

${postSections}
`;
}

function buildSitemap(posts) {
  const homeLastMod = getGitLastMod(["src/data/site.js", "src/components", "index.html"]);
  const aiLastMod = getGitLastMod(["public/ai/index.html", "src/data/site.js"]);
  const learnLastMod = getGitLastMod(["public/learn/index.html", "src/data/site.js"]);
  const latestPostLastMod =
    posts
      .map((post) => post.lastmod)
      .filter(Boolean)
      .sort()
      .pop() || null;

  const urls = [
    { loc: `${SITE_URL}/`, lastmod: homeLastMod, changefreq: "monthly", priority: "1.0" },
    {
      loc: `${SITE_URL}${AI_CONSULTING.path}`,
      lastmod: aiLastMod,
      changefreq: "monthly",
      priority: "0.8",
    },
    { loc: BLOG_META.url, lastmod: latestPostLastMod, changefreq: "weekly", priority: "0.9" },
    {
      loc: `${SITE_URL}${LEARN_WORKSHOPS.path}`,
      lastmod: learnLastMod,
      changefreq: "monthly",
      priority: "0.6",
    },
    ...posts.map((post) => ({
      loc: post.url,
      lastmod: post.lastmod,
      changefreq: "monthly",
      priority: "0.8",
    })),
  ];

  const entries = urls
    .map((url) => {
      const lastmodLine = url.lastmod ? `\n    <lastmod>${url.lastmod}</lastmod>` : "";
      return `  <url>
    <loc>${escapeXml(url.loc)}</loc>${lastmodLine}
    <changefreq>${url.changefreq}</changefreq>
    <priority>${url.priority}</priority>
  </url>`;
    })
    .join("\n");

  return {
    count: urls.length,
    xml: `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`,
  };
}

function buildRss(posts) {
  const latestDate = posts[0]?.date ? toRfc822Date(posts[0].date) : new Date().toUTCString();
  const items = posts
    .map((post) => {
      const pubDate = toRfc822Date(post.date);
      const categories = post.tags
        .map((tag) => `      <category>${escapeXml(tag)}</category>`)
        .join("\n");
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(post.url)}</link>
      <guid isPermaLink="true">${escapeXml(post.url)}</guid>
      <description>${escapeXml(post.description)}</description>${
        pubDate ? `\n      <pubDate>${pubDate}</pubDate>` : ""
      }${categories ? `\n${categories}` : ""}
    </item>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(BLOG_META.feedTitle)}</title>
    <link>${BLOG_META.url}</link>
    <description>${escapeXml(BLOG_META.description)}</description>
    <language>en-us</language>
    <lastBuildDate>${latestDate}</lastBuildDate>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;
}

function buildJsonFeed(posts) {
  return (
    JSON.stringify(
      {
        version: "https://jsonfeed.org/version/1.1",
        title: BLOG_META.feedTitle,
        home_page_url: BLOG_META.url,
        feed_url: `${SITE_URL}/feed.json`,
        description: BLOG_META.description,
        language: "en-US",
        authors: [
          {
            name: PROFILE.name,
            url: `${SITE_URL}/`,
          },
        ],
        items: posts.map((post) => ({
          id: post.url,
          url: post.url,
          title: post.title,
          summary: post.description,
          content_text: post.markdown,
          ...(toIsoDate(post.date) ? { date_published: toIsoDate(post.date) } : {}),
          ...(toIsoDate(post.verifiedModified)
            ? { date_modified: toIsoDate(post.verifiedModified) }
            : {}),
          tags: post.tags,
        })),
      },
      null,
      2
    ) + "\n"
  );
}

function buildRobotsTxt() {
  return `User-Agent: *
Disallow: /cdn-cgi/

Sitemap: ${SITE_URL}/sitemap.xml
`;
}

function formatHeaderBlock(routePattern, headers) {
  const lines = Object.entries(headers).map(([key, value]) => `  ${key}: ${value}`);
  return `${routePattern}\n${lines.join("\n")}`;
}

function buildHeadersFile(posts) {
  const pageHeaders = (mdPath, includeFeeds = true) => ({
    Vary: "Accept",
    Link: buildDiscoveryLinkHeader(mdPath, { includeFeeds }),
    "Content-Signal": CONTENT_SIGNAL,
  });

  const mdPaths = [
    "/index.md",
    "/blog/index.md",
    `${AI_CONSULTING.path}index.md`,
    `${LEARN_WORKSHOPS.path}index.md`,
    ...posts.map((post) => `/blog/${post.slug}/index.md`),
  ];

  const blocks = [
    formatHeaderBlock("/", pageHeaders("/index.md")),
    formatHeaderBlock("/blog/", pageHeaders("/blog/index.md")),
    ...posts.map((post) =>
      formatHeaderBlock(`/blog/${post.slug}/`, pageHeaders(`/blog/${post.slug}/index.md`))
    ),
    formatHeaderBlock(AI_CONSULTING.path, pageHeaders(`${AI_CONSULTING.path}index.md`, false)),
    formatHeaderBlock(LEARN_WORKSHOPS.path, pageHeaders(`${LEARN_WORKSHOPS.path}index.md`, false)),
    ...mdPaths.map((mdPath) =>
      formatHeaderBlock(mdPath, {
        "Content-Type": "text/markdown; charset=utf-8",
        Vary: "Accept",
      })
    ),
    formatHeaderBlock("/llms.txt", { "Content-Type": "text/markdown; charset=utf-8" }),
    formatHeaderBlock("/llms-full.txt", { "Content-Type": "text/markdown; charset=utf-8" }),
    formatHeaderBlock("/rss.xml", { "Content-Type": "application/rss+xml; charset=utf-8" }),
    formatHeaderBlock("/feed.json", { "Content-Type": "application/feed+json; charset=utf-8" }),
  ];

  return `${blocks.join("\n\n")}\n`;
}

function generateAll() {
  if (!fs.existsSync(DIST_DIR)) {
    throw new Error(`dist directory not found at ${DIST_DIR}. Run vite build first.`);
  }

  const posts = loadPosts();
  const homeMd = buildHomeMarkdown(posts);
  const blogIndexMd = buildBlogIndexMarkdown(posts);
  const aiMd = buildAiMarkdown();
  const learnMd = buildLearnMarkdown();
  const llmsTxt = buildLlmsTxt(posts);
  const llmsFullTxt = buildLlmsFullTxt(posts, homeMd, aiMd, learnMd);
  const sitemap = buildSitemap(posts);
  const rss = buildRss(posts);
  const jsonFeed = buildJsonFeed(posts);

  injectJsonLd("ai/index.html", buildAiSchema());
  injectJsonLd("learn/index.html", buildLearnSchema());

  writeDistFile("robots.txt", buildRobotsTxt());
  writeDistFile("_headers", buildHeadersFile(posts));
  writeDistFile("sitemap.xml", sitemap.xml);
  writeDistFile("llms.txt", llmsTxt);
  writeDistFile("llms-full.txt", llmsFullTxt);
  writeDistFile("rss.xml", rss);
  writeDistFile("feed.json", jsonFeed);
  writeDistFile("index.md", homeMd);
  writeDistFile("blog/index.md", blogIndexMd);
  writeDistFile("ai/index.md", aiMd);
  writeDistFile("learn/index.md", learnMd);

  for (const post of posts) {
    writeDistFile(`blog/${post.slug}/index.md`, buildPostMarkdown(post));
  }

  console.log(
    `Generated site assets in dist/: robots.txt, _headers, sitemap.xml (${sitemap.count} URLs), llms.txt, llms-full.txt, rss.xml, feed.json, and ${posts.length + 4} markdown twins.`
  );
}

generateAll();
