# Claude Code — Handoff Notes

This repo (`supramental-gold`) is the design system for **CyberChitta**.
It is the source of truth for tokens, primitives, the compiled CSS
bundle, and brand assets.

Consumers depend on SG via a `github:cyberchitta/supramental-gold#<tag>`
dep pin in their `package.json`. A small `_data/sg.js` on each consumer
derives jsDelivr URLs from that pin — see `README.md`.

For the *craft briefs* — house voice and editorial discipline in `voice.md`,
look/layout/anti-patterns/iconography in `visual.md`. This file (CLAUDE.md)
is for production-wiring handoff only; design and editorial decisions live in
`voice.md` / `visual.md`, and decision rationale lives in `NOTES.md`.

## Deployments

| Site | URL | Where it builds |
|---|---|---|
| Main site | https://www.cyberchitta.cc | Netlify, from `main` |
| ch-ai-tanya | https://ch-ai-tanya.cyberchitta.cc | GitHub Pages, from `main` |
| sorted-studs | https://sorted-studs.cyberchitta.cc | Netlify, from the orphan `live` branch (repo base: `subsite/`) — publishing is a path-scoped checkout off `staging`, not a merge; see that repo's `_notes/decisions/subsite-deploy-branches.md` |
| apodictic | https://apodictic.cyberchitta.cc | GitHub Pages, from `main` (repo base: `site/`). The only consumer whose prose SG does not wrap from markdown: Verso emits pre-rendered HTML fragments from Lean (`lake exe generate-doc`), `doc.md` paginates over them, and a `verso-page` custom element prints each fragment — SG supplies chrome, not rendering. |

(A staging context for the main site exists on Netlify; its URL is
deliberately not listed here because this file is checked into a
public repo.)

---

## What's in the package

| Path | Notes |
|---|---|
| `package.json` | `@cyberchitta/supramental-gold`. `exports` cover plugin entry, primitives, helpers, and CSS files. |
| `tailwind.css` | Bundle build entry. Multi-source `@source` scan covers SG + every sibling consumer repo. |
| `dist/styles.css` | Compiled bundle (~132KB minified). Tracked in git; served via jsDelivr to consumers. |
| `colors-and-type.css` | Plain CSS custom properties. Light + dark tokens. |
| `ui-kit.css` | Component styles + wiki design vocabulary. |
| `eleventy/index.js` | Eleventy plugin — registers `sgHelpers` global, adds `sgWrapCredits` + `sgRepositionFootnotes` + `sgGlbScripts` HTML transforms, and amends eleventy's default markdown library with house plugins. Accepts `{ internalDomains: [...] }` option, forwarded to `markdown-library`. |
| `eleventy/helpers.js` | `formatDate`, `parentConcepts`, `findingBySlug`, `conceptBySlug`, `byTitle`, `byDateDesc`, `yearMonth`, `removeFirstHeading`, `getLatestUpdateDate`, `getLatestVersion`, `bylineDates`, `bylineWriters`, `stripPTags`, `foldSections`. |
| `eleventy/site-url.js` | `resolveSiteUrl(canonicalUrl)` — derives `site.url` for the current build context. Production returns the canonical domain; other Netlify contexts self-reference via `DEPLOY_PRIME_URL`; non-Netlify hosts fall through to the canonical. Exists because `DEPLOY_PRIME_URL` is set in *every* Netlify context and names the branch subdomain, so reading it unconditionally publishes a non-canonical host into `og:url`, the canonical link, the sitemap and the feed (www 2026-05-23 → 2026-09-06; the same line had been copied into sorted-studs). |
| `eleventy/build-helpers.js` | `readingTimeForFile`, `readingTime(body, data)`, `calculateReadingTime`, `stripNonReadingSections`, `stripFootnotes`, `referenceSections`, `stripNamedSections`. Build-time only (imports `fs` + `gray-matter`); not template helpers. Encodes the house rule that Credits, Document History, footnotes and a page's `nonReadingSections` / `foldSections` don't count toward reading time. |
| `eleventy/markdown-library.js` | `createHouseMarkdownLibrary({ internalDomains })`, `applyHousePlugins(md, opts)`. House markdown shape: `html`/`breaks`/`linkify` defaults, `.link` class on `<a>`, markdown-it-anchor, markdown-it-external-links, markdown-it-footnote, and build-time syntax highlighting (highlight.js core + `graphql` + `typescript` + `highlightjs-lean4`, with `lean` aliased to `lean4`); an unlabelled or unknown fence falls through to markdown-it's own escaping. SG plugin auto-amends eleventy's default md via `applyHousePlugins`; consumers with a custom `setLibrary` (e.g. live's `_data/markdown.js`) call `createHouseMarkdownLibrary` directly. |
| `eleventy/section-title-transform.js` | Generic factory for rewriting `<h2>` titles into `.group-header` shape + classing the following `<ul>`. |
| `eleventy/custom-element-renderer.js` | Generic factory; exported, not auto-registered. For consumers wanting HTML-tag-style authoring in their own namespaces. A thin EJS wrapper over the scanner. A tag's template is looked up in the consumer's includes, then SG's `eleventy/`, so a tag can name an SG primitive directly. |
| `eleventy/custom-element-scanner.js` | `createCustomElementScanner` (export `./eleventy/scanner`) — the output-agnostic scan: tag regex, attributes, template resolution, content parsers, splicing. The caller's `renderTemplate` callback renders; www's llms.txt markdown path is the second caller. Throws on an unresolvable element unless `onError` is given. |
| `eleventy/glb-scripts.js` | The `sgGlbScripts` transform: loads `<model-viewer>` and the theme / reduced-motion script once, before `</body>`, on a page holding a `glb-figure` (`data-sg-glb`). Plugin transforms run after the consumer's own, so element-rendered figures are already there. |
| `eleventy/primitives/header.ejs` | Accepts `brandLogoUrl` (consumer passes the jsDelivr URL from `sg.js`). |
| `eleventy/primitives/chrome.ejs` | Forwards `brandLogoUrl` to `header`. Hardcodes `mainSiteUrl: https://www.cyberchitta.cc` for sub-sites. |
| `eleventy/primitives/footer.ejs` | Accepts `mainSiteUrl`. |
| `eleventy/primitives/sub-site-bar.ejs`, `status-badge.ejs`, `entry-title-row.ejs`, `provenance.ejs`, `outbound-action.ejs`, `section-title.ejs` | Wiki design vocabulary, used by `ch-ai-tanya` (section-title-transform also wired in sorted-studs for custom headings if needed). |
| `eleventy/primitives/article-list.ejs` | Grouped article-list — the production listing surface of the main site (`www.cyberchitta.cc`). Renders thread eyebrows (`.thread-eyebrow`, defined in `colors-and-type.css`) and folds groups via `helpers.foldSections`. |
| `eleventy/primitives/glb-figure.ejs` | A 3D model in the house figure frame. Locals `src` (a URL), `alt` (both required), `orbit`, `caption`, `themed` (a `-light` / `-dark` pair under `src`'s base name). Consumers register their own tag straight to it (`{ 'glb-pane': 'primitives/glb-figure.ejs' }`), with `themed="true"` authored on the tag. |
| `eleventy/primitives/image-figure.ejs` | A still in one file, in the house figure frame. Locals `src` (a URL), `alt`, `frame` (`"WxH"`, the pixel size, so the figure holds its height before the file arrives; all three required), `caption`. Consumers register it as a showcase type (`{ showcase: { image: 'primitives/image-figure.ejs' } }`) and author `<showcase type="image" … />`. A light / dark pair is a different figure (www's `themed-image`). |
| `eleventy/primitives/hero.ejs` | The featured-image hero, included by `layouts/base-chrome`. Locals `featuredImage`, `imageCredit` (HTML; also the alt text), `imageCaption`, `title`; `width`, `height` and `heroFocus` from `site.images`. Styled by the `cc-hero-*` classes, which give the ⓘ card its link styles. |
| `eleventy/primitives/article-card.ejs`, `article-view.ejs`, `collaborator-chip.ejs` | Sample — design vocabulary in `cc-*` paradigm; not wired into any production consumer. |
| `eleventy/layouts/base-chrome.ejs` | Shared article-fidelity head/body chrome. Consumer's `_includes/layouts/base.ejs` is a thin shim: sets `permalink` frontmatter, then `<%- include('layouts/base-chrome') %>`. Used by the main site and `sorted-studs/subsite/`. |
| `eleventy/layouts/article-body.ejs` | Shared article shell — `<article>` with byline header, content section, and footer (update history, X conversation link, CTA). Consumer's `_includes/layouts/article.ejs` is a thin shim: sets `layout: layouts/base` + `ogType: article`, then `<%- include('layouts/article-body') %>`. Byline and footer blocks gate on optional locals so sub-sites can opt out. |
| `eleventy/partials/site-meta.ejs`, `site-fonts.ejs`, `theme-init.ejs` | Lifted from the main site's `base.ejs` decomposition. Consumed by `layouts/base-chrome`. Override by placing the same path in the consumer's `_includes/`. |
| `eleventy/partials/site-analytics.ejs`, `site-scripts.ejs` | Empty defaults. Slots shadowed by the consumer; main site uses them for GA and the CSR template-manager wiring. |
| `assets/cc-260928.{svg,png}` | Canonical CC mark. Plain blobs, never LFS: jsDelivr serves an LFS pointer as the response body, under an image content-type (jsdelivr/jsdelivr#18235). Served via jsDelivr. |
| `assets/cc-250815-v4.svg` | Source-of-mark working file; not used at runtime. |

---

## Brand-asset routing

- **CSS bundle** + **brand mark** (`cc-260928.svg`, `cc-260928.png`)
  served from jsDelivr at `@<tag>`. One canonical URL per asset across
  all consumers → real cross-site cache hits.
- **Per-article featured images** stay on each consumer's own domain
  (they're the consumer's content, not brand).
- Where a consumer uses the CC mark as a featured image (e.g. live's
  `witness-ai`, `supramental-ai`), it references the jsDelivr URL in
  the consumer's `featuredImages` entry. The consumer's `base.ejs`
  needs an `absUrl` guard so OG/Twitter meta tags don't double-prefix
  absolute URLs.

---

## Single-source SG version pin

Each consumer's `package.json` carries the version in one place:

```jsonc
"@cyberchitta/supramental-gold": "github:cyberchitta/supramental-gold#<vX.Y.Z>"
```

`_data/sg.js` in the consumer parses the `#tag` (via `.split('#').pop()`)
and builds jsDelivr URLs (CSS bundle, brand SVG, brand PNG). Templates
reference `<%= sg.cssBundleUrl %>`, `<%= sg.logoSvgUrl %>`, and pass
`brandLogoUrl: sg.logoSvgUrl` to `header` / `chrome`.

Bumping SG is a single edit to the dep ref + `bun install` + commit
(both `package.json` and `bun.lock`). CI uses `--frozen-lockfile` so
the two must move together.

---

## Wiring the live site (recap)

Live's data layer:
- `_data/sg.js` — derives SG URLs from `package.json` dep ref.
- `_data/site.js` — hand-edited config (URL, title, authors,
  featuredImages, externalImages) referencing `sg.*` for brand URLs.
  Imports auto-generated `siteIndex.json` for `images` + `articles`.
- `_data/siteIndex.json` — written by `build/index-site-content.js`
  (walks `src/assets/`, gets dimensions); reading times updated by
  `build/update-reading-times.js`.

`src/_includes/layouts/base.ejs`: thin shim — sets `permalink`
frontmatter and delegates to `layouts/base-chrome` (resolved from SG
via EJS views). Brand URLs, OG/Twitter meta, fonts, theme-init,
featured image, JSON-LD all live in SG now. Consumer retains
`partials/site-analytics.ejs` (GA) and `partials/site-scripts.ejs`
(CSR template-manager) — shadow-by-filename overrides of SG's empty
defaults.

`eleventy.config.js`:
- Registers SG plugin.
- Adds **both** `src/_includes` and SG's `eleventy/` to EJS `views`
  (in that priority order). The consumer path comes first so
  consumer files shadow SG defaults; this is what makes
  `partials/site-analytics.ejs` and `partials/site-scripts.ejs`
  overrides actually resolve.
- Passes the static `site` config explicitly into the
  custom-element renderer's `dataContext` (the JSON-dir loader
  can't read a `.js` data file).

### Data contract for `layouts/base-chrome`

Consumers using the shared chrome must provide:

- `site.title`, `site.url`, `site.description` — derive `site.url` with `resolveSiteUrl()` from `@cyberchitta/supramental-gold/eleventy/site-url` rather than reading `DEPLOY_PRIME_URL` directly; SG renders this value into the canonical link, `og:url`, `twitter:url` and the JSON-LD, and does not compute it.
- `site.mainSiteUrl` *(sub-sites only)* — absolute URL of the main CyberChitta site (`https://www.cyberchitta.cc`). Sets the brand-logo link target. Omit for the main site itself (logo falls back to `/`).
- `site.markdownMirror` *(optional, default off)* — set `true` only on a consumer that builds the `/llms/` markdown mirror (`/llms/index.md`, `/llms/articles/<slug>.md`). Gates the `<link rel="alternate" type="text/markdown">` tag; without it every sub-site home page advertised a mirror it does not have (found via apodictic, 2026-09-05).
- `site.feed` *(optional, default off)* — set `true` only on a consumer that builds `feed.xml`. Gates the `<link rel="alternate" type="application/rss+xml">` tag, whose `href` is the consumer's OWN origin; without it a feed-less sub-site advertises a feed it does not have (found via apodictic, 2026-09-05). Distinct from the footer's RSS icon, which uses `mainSiteUrl` and correctly points at the main-site feed.
- `site.featuredImages[page.url] = { url, caption, credit, ogFormat? }` (per-article hero metadata)
- `site.images = [{ url, width, height }, ...]` (for figure intrinsic-size attributes)
- `sg.cssBundleUrl`, `sg.logoSvgUrl` (from the per-consumer `_data/sg.js`)
- `helpers.stripHtml(html)` — only invoked when a `featuredImage` has a `credit`
- `env.eleventyEnv` — read by `partials/site-analytics` (production-gates the GA snippet)
- Page-level locals: `title`, `description`, `ogDescription`, `ogType`, `publishedAt`, `updatedAt`

### Data contract for `layouts/article-body`

Inherits the base-chrome contract (the article shim sets `layout: layouts/base`). The article shell additionally reads:

- Page-level locals — all optional, each block gates on its own:
  - `title` — required (renders the `<h1>`).
  - `writers`, `showrunner` — byline block. Absent → no byline.
  - `publishedAt` — date line in the byline. `updates` (array of `{date, note?}`) drives the "Updated <date>" appendix and the Update History footer section. `form` (`fixed` default \| `serial` \| `living`) shapes the byline: serial reads "Latest <date>"; living reads "v<version> · <date>" from the last `updates` entry's `version` and never shows `publishedAt` (plain `publishedAt` until the first versioned revision).
  - `cta` — markdown string; rendered into the bordered footer block.
  - `xConversationId` — adds the "Tell us on X" footer line.
- Optional consumer-provided helpers (only invoked when their gate fires):
  - `helpers.getAuthorImage(tag)` — used by the showrunner avatar chip.
  - `helpers.renderMarkdown(md)` — used to render update notes and the CTA body.
- Reading time pulled from `site.articles.find((a) => a.url === page.url).readingTime` when `site.articles` is provided; absent → no reading-time appendix.

A sub-site that ships pages with just `title` and `content` (no byline, no dates, no CTA, no updates) renders cleanly — only the `<h1>` and the article body appear.

Live also retains a CSR footer (uses its own `build/ejs-precompiler.js`
and `template-manager.js` for client-side hydration). SG's
`primitives/footer.ejs` is the sub-site SSR variant of the same body;
the two are kept in sync.

---

## Things to verify on first checkout

- `colors-and-type.css` declares all expected vars (light + dark).
- `bun install && bun run build:css` produces `dist/styles.css`
  without warnings (sibling consumer repos must exist for the
  multi-source scan — see `tailwind.css` for the listed paths).
- The sub-sites (`ch-ai-tanya/` and `sorted-studs/subsite/`) both build cleanly against this checkout; use either as a reference consumer (ch-ai-tanya for wiki transforms + section titles; sorted-studs for custom elements + 3D).

---

## Pointers

- `voice.md` — house voice, attribution, surface registers,
  editorial discipline. Read before drafting or copyediting.
- `visual.md` — visual brief (look, layout, motion, anti-patterns,
  iconography). Read before designing.
- `SKILL.md` — AI-skill router. Delegates to one of eight children under
  `skills/`: `design-throwaway`, `design-surface`, `wire-consumer`,
  `wire-deploy`, `draft-article`, `copyedit`, `vibe`, `vidhi`.
- `README.md` — consumer integration guide, release workflow,
  dev-testing options.
- `NOTES.md` — decision log.

## Code style

Code follows the global `code-style` and `javascript-style` skills; load them before writing code.

## Working notes (gitignored)

Tracked separately in the private `working-notes` repo, symlinked at `_notes/`;
invisible to the `Grep`/`Glob` tools (global `CLAUDE.md` has the `rg` forms).
Read directly when relevant:

- `_notes/NEXT_STEPS.md` — forward-looking work, not commitments (was `TODO.md`)
- `_notes/vibe-draft.md` — top-down, first-principles draft of the code
  disposition; outline stage, not yet a brief
- `_notes/vibe-reconciliation-handoff.md` — live brief for reconciling that
  draft against the bottom-up `skills/vibe` rulebook

Speculative unless stated otherwise. Do not implement from these without asking.

Sessions may edit `_notes/` directly (authorised by the Showrunner,
2026-09-27).
