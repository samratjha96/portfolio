# AGENTS.md

Guidelines for AI agents working on this portfolio codebase.

## Development Commands

```bash
npm run dev      # Start dev server (http://localhost:5173)
npm run build    # Build for production (outputs to dist/)
npm run preview  # Preview production build locally
```

## Project Architecture

3D portfolio website built with:

- **Vite** - Build tool and dev server
- **React** - UI framework
- **Three.js** - 3D rendering (via @react-three/fiber and @react-three/drei)
- **Motion** (`motion/react`) - Animations
- **TailwindCSS** - Styling
- **Web3Forms** - Contact form

### Key Concepts

**Component Structure**: Section-based layout (Hero, About, Experience, etc.), orchestrated from App.jsx. 3D components isolated in `canvas/` folder.

**3D Components**: Models loaded from `/public` using @react-three/fiber. Loaded asynchronously with Suspense and fallback loaders.

**SectionWrapper HOC**: Wraps content sections with consistent styling, animations, and scroll behavior. Handles section IDs for navigation.

**Data Management**: Pure site content (profile, experience, projects, skills, media, consulting, workshops) lives in `src/data/site.js`. `src/constants/constants.js` attaches Vite image imports for React components, while `scripts/generate-site-assets.js` reads `src/data/site.js` and `src/blog/posts/*.mdx` during `npm run build` to generate `dist/sitemap.xml`, `dist/llms.txt`, `dist/llms-full.txt`, `dist/rss.xml`, `dist/feed.json`, and per-route `index.md` twins. `functions/_middleware.js` serves the `.md` twins when a client sends `Accept: text/markdown`.

**Styling**: TailwindCSS with custom config in `tailwind.config.cjs`. Additional styles in `src/styles.js`.

**Animation Systems**: Motion (UI), raw WebGL2 (hero rack), and Three.js (contact globe).

**Responsive Design**: TailwindCSS breakpoints. 3D elements conditionally rendered/scaled based on device.

## Image Optimization (Critical)

All images MUST be optimized. The site went from ~17MB to ~316KB through optimization.

### Required Format

- WebP for photographs and screenshots
- SVG for icons and simple graphics
- Store in `src/assets/optimized/`

### Converting Images

```bash
# Project screenshots (~900px width)
cwebp -q 80 -resize 900 0 input.png -o src/assets/optimized/output.webp

# Hero/background images (~1920px width)
cwebp -q 80 -resize 1920 0 input.png -o src/assets/optimized/output.webp

# Small icons/thumbnails (64-128px)
cwebp -q 85 -resize 128 0 input.png -o src/assets/optimized/output.webp
```

### Import Pattern

```javascript
// Correct - from optimized folder
import myImage from "./optimized/my-image.webp";

// Wrong - unoptimized
// import myImage from "./my-image.png";
```

### Image Element Requirements

All `<img>` tags MUST include:

```jsx
<img
  src={image}
  alt="Project screenshot"
  width={360}
  height={230}
  loading="lazy"  // for below-fold images
  className="..."
/>
```

## Code Splitting

### Lazy Loading Heavy Components

```jsx
import { lazy, Suspense } from "react";

const Tech = lazy(() => import("./components/Tech"));

<Suspense fallback={<div className="h-[300px]" />}>
  <Tech />
</Suspense>;
```

### Vite Chunk Configuration

`vite.config.js` uses Rolldown code splitting for the `three` chunk. The contact globe loads that chunk when its reserved box nears the viewport. Vite splits other dynamic imports automatically.

## Performance Testing

### Running Lighthouse Locally

```bash
# Build and preview first
npm run build && npm run preview

# Run Lighthouse (separate terminal)
npx lighthouse http://localhost:4173 --output=json --output-path=/tmp/lighthouse.json --chrome-flags="--headless --no-sandbox" --only-categories=performance

# Extract key metrics
cat /tmp/lighthouse.json | jq '{
  score: (.categories.performance.score * 100 | round),
  fcp_s: (.audits["first-contentful-paint"].numericValue / 1000),
  lcp_s: (.audits["largest-contentful-paint"].numericValue / 1000),
  tbt_ms: .audits["total-blocking-time"].numericValue,
  cls: .audits["cumulative-layout-shift"].numericValue
}'
```

### Performance Targets

- Lighthouse score: 65+ (realistic with Three.js)
- First Contentful Paint: < 2s
- Largest Contentful Paint: < 4s
- Cumulative Layout Shift: < 0.1

## Architecture Decisions

### Hero Rack

The hero's 42U rack (`src/components/rack/`) is raw WebGL2, not Three.js, so it stays out of the `three` chunk. `mountRack.js` is loaded by dynamic import after mount and starts WebGL only after `load`, at idle, once the rack is on screen. Until then an SVG poster fills the reserved box. Each project card needs `id="project-N"` and `data-rack-index` so the rack can light it. The rack host carries `data-client-only`, which `scripts/prerender.js` empties so the static HTML holds no dead canvas.

The Tech section is text chips, not a WebGL canvas per technology, which would cost 14 contexts on one page.

### Prerender and Hydration

`scripts/prerender.js` snapshots React routes with Puppeteer for crawlers and first paint. `main.jsx` hydrates matching prerendered blog pages after preloading the current post's MDX. The home page renders afresh with `createRoot` because its client-only widgets are not captured in the snapshot.

### Three.js Bundle Size

Three.js adds ~995KB to the bundle (gzipped: ~282KB). Unavoidable for 3D features. Mitigation:

- Code-split into separate chunk (done)
- Lazy-load components using Three.js (done)
- Use `frameloop="demand"` on Canvas (done)

## Adding New Projects

1. Create optimized screenshot:

   ```bash
   cwebp -q 80 -resize 900 0 new-project.png -o src/assets/optimized/new-project.webp
   ```

2. Import in `src/assets/index.js`:

   ```javascript
   import newProject from "./optimized/new-project.webp";
   export { ..., newProject };
   ```

3. Add to projects array in `src/constants/constants.js`

## URL Standards (Critical for SEO)

All URLs MUST follow these rules to avoid SEO issues (canonical redirects, duplicate content).

### Canonical Domain

The canonical domain is `https://www.samratjha.com` (with `www`).

- `.htaccess` redirects `samratjha.com` → `www.samratjha.com`
- All hardcoded URLs must use `www.samratjha.com`

### Trailing Slashes

All URLs MUST include trailing slashes:

```javascript
// Correct
const SITE_URL = "https://www.samratjha.com";
const blogUrl = `${SITE_URL}/blog/`;
const postUrl = `${SITE_URL}/blog/${slug}/`;

// Wrong - will cause redirect chain
const blogUrl = `${SITE_URL}/blog`;
const postUrl = `${SITE_URL}/blog/${slug}`;
```

### Internal Links

React Router `<Link>` components must use trailing slashes:

```jsx
// Correct
<Link to="/blog/">Blog</Link>
<Link to={`/blog/${post.slug}/`}>{post.title}</Link>

// Wrong
<Link to="/blog">Blog</Link>
<Link to={`/blog/${post.slug}`}>{post.title}</Link>
```

### Files to Update When Adding New Routes

When adding new pages/routes, ensure URLs are correct in:

1. `src/data/site.js` - Navigation links, canonical `SITE_URL`, and structured site data
2. `src/components/blog/*.jsx` - Any Link components
3. `scripts/generate-site-assets.js` - Add new static routes so `sitemap.xml`, `llms.txt`, `llms-full.txt`, and `index.md` twins include them automatically

### SITE_URL Constant

`SITE_URL` (`https://www.samratjha.com`, with `www` and no trailing slash) is defined once in `src/data/site.js` and imported by React components and build scripts.

## Common Pitfalls

1. **Adding unoptimized images**: Always convert to WebP first
2. **Missing image dimensions**: Causes Cumulative Layout Shift
3. **Eager loading below-fold images**: Use `loading="lazy"`
4. **Testing on dev server**: Always test performance on production build
5. **Importing from wrong path**: Use `./optimized/` folder for images
6. **URLs without www**: Always use `www.samratjha.com`
7. **URLs without trailing slashes**: Always add trailing slashes to paths (e.g., `/blog/` not `/blog`)
