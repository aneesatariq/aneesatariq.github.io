# Aneesa Tariq — Portfolio

Premium personal portfolio for **Aneesa Tariq**, Business Development & Client Acquisition Specialist (Islamabad, Pakistan).

Live site: [https://aneesatariq.github.io/](https://aneesatariq.github.io/)

Built with HTML5, CSS3, vanilla ES modules, JSON-driven content, and a Progressive Web App shell. No frameworks or build tools.

## Local preview

Serve the project root over HTTP (required for ES modules, fetch, and the service worker):

```bash
# Python
python -m http.server 8080

# Node
npx serve .

# Laragon / Apache
# Point the vhost document root at this folder, then open the site URL.
```

Open `http://localhost:8080/` (or your Laragon host).

## Content management

All portfolio copy and structure live in JSON:

| File | Purpose |
|------|---------|
| [`assets/json/content.json`](assets/json/content.json) | Profile, nav, sections, services, portfolio scopes, tools, experience, education, contact, UI strings, Inixio credit |
| [`assets/json/settings.json`](assets/json/settings.json) | Feature flags, design tokens, PWA, welcome popup, image/font paths |
| [`assets/json/version.json`](assets/json/version.json) | Release version used for cache busting / SW updates |

Edit JSON carefully (valid JSON only—no comments). After publishing content changes, bump `version` in `version.json` (currently `1.1.0`) and the `VERSION` constant in [`sw.js`](sw.js) so clients refresh cached shell assets.

### Feature flags

In `settings.json` → `features`:

- `portfolioFilters`, `toolFilters`, `detailDialogs`
- `scrollReveal`, `academicCounters`
- `parallax`, `tilt`, `cursorSpotlight`, `scrollProgress` — visual effects (pointer-based ones only run on hover-capable fine pointers, and all are skipped under `prefers-reduced-motion`)
- `welcomePopup`, `copyEmail`, `contactComposer`, `backToTop`
- `pwa`
- `verifiedMetrics` — keep `false` until freelance performance figures are verified for public use

### Images

Hero, about, and social images are wired in `settings.json` → `assets.images`. Replace files under `assets/image/covers/` and `assets/image/icons/` with final assets using the same filenames (or update the paths in settings / `manifest.json`).

## Customization

- **Colors:** `settings.json` → `design.colors`, mirrored in [`assets/css/tokens.css`](assets/css/tokens.css)
- **Typography:** `settings.json` → `design.typography` (`heading`, `body`, `mono` stacks, applied as CSS variables). Outfit (headings) and Inter (body) are self-hosted variable fonts in [`assets/fonts/`](assets/fonts/); mono uses the system stack `ui-monospace, "Cascadia Mono", "SFMono-Regular", Menlo, Consolas, monospace`.
- **Sections:** rendered by [`assets/js/modules/render.js`](assets/js/modules/render.js) from `content.json`
- **Interactions:** modules under [`assets/js/modules/`](assets/js/modules/) — `nav` (sticky header, scroll progress, scroll-spy), `motion` (reveals, counters), `effects` (parallax, card spotlight, portrait tilt), `welcome` (first-visit modal), `contact` (validated `mailto:` composer)

## PWA

- [`manifest.json`](manifest.json) — install metadata (relative `start_url` / `scope` for GitHub Pages)
- [`sw.js`](sw.js) — network-first navigations, versioned shell precache, offline fallback to [`offline.html`](offline.html)
- Install / update banners are driven by `content.ui.pwa` and `settings.pwa`

## GitHub Pages deployment

1. Push this repository to GitHub (`aneesatariq/aneesatariq.github.io` or a project Pages repo).
2. Enable **GitHub Pages** from the branch that contains `index.html` at the site root (or `/docs` if you choose that setup).
3. Keep asset URLs relative (`./`) as configured in `settings.deployment`.
4. Confirm `robots.txt`, `sitemap.xml`, and Open Graph URLs match the production host.
5. After deploy, verify HTTPS, PWA installability, and that `sw.js` registers on the production origin.

Apache / Laragon: [`.htaccess`](.htaccess) disables directory indexes. GitHub Pages ignores `.htaccess`; folder-level `assets/**/index.html` guards cover listing there.

## Accessibility & SEO

- Semantic landmarks, skip link, focus-visible styles, dialog keyboard support
- `prefers-reduced-motion` respected for reveals and hero motion
- Canonical URL, Open Graph / Twitter meta, JSON-LD `Person`, sitemap, robots

## Contact note

The contact composer opens the visitor’s email app via `mailto:`. Nothing is stored or sent by this website.

## Credit

Developed by [Inixio Technologies](https://inixiotechnologies.com).
