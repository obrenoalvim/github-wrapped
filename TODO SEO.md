# TODO SEO

> Last updated: 2026-09-10

## Pending Changes

### Swap placeholder URLs for a real deploy domain
- **Source:** own judgment — the right answer depends on where/if this gets deployed
- **What:** `canonical`, `og:url`, `og:image`, `twitter:image`, `public/sitemap.xml` and `public/llms.txt` currently all point at `https://github.com/obrenoalvim/github-wrapped` (the repo page) as a stand-in, since the app is meant to run locally and has no live domain yet.
- **Where:** `index.html` (meta/JSON-LD block), `public/sitemap.xml`, `public/llms.txt`
- **Why:** if this ever gets deployed (Vercel/Netlify/GitHub Pages), those URLs should point at the real hosted app, not the repo page — otherwise Open Graph previews and the sitemap will link back to GitHub instead of the working tool.
- **Risk:** none to apply now (repo URL is a valid fallback), but low-value until a real domain exists. Revisit if/when deployed.
- **Effort:** Low

### Preload the two Google Fonts weights actually used above the fold
- **Source:** general Core Web Vitals guidance (web.dev) — font requests block first paint text
- **What:** add `<link rel="preload" as="font" ...>` for the JetBrains Mono 700/800 and Fraunces 500 weights used in the hero, instead of relying only on the stylesheet `<link>`
- **Where:** `index.html` `<head>`
- **Why:** shaves a request-chain hop off first contentful paint for the hero text
- **Risk:** the exact Google Fonts static font URLs are versioned/rotated — needs verifying against the current `fonts.gstatic.com` response before hardcoding, or it'll silently miss
- **Effort:** Low
