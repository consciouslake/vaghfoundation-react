# Vagh Foundation — Website

Marketing / brochure site for the Vagh Foundation, an Ahmedabad-based NGO working
across nourishment, learning, wellbeing, and the environment. It is a small,
mostly-static, content-driven site that is **pre-rendered to HTML at build time**
and hydrated into a React SPA in the browser.

> **Active branch:** `new-mozilla-theme-10` holds the latest work. `main` is
> behind. Branch off `new-mozilla-theme-10` and open PRs against it unless told
> otherwise.

---

## 1. Tech stack

| Area | Choice | Notes |
| --- | --- | --- |
| UI library | **React 19** (`react`, `react-dom` ^19.2) | No class components; function components + hooks only. |
| Language | **TypeScript ~6.0** | Strict-ish: `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`, `erasableSyntaxOnly`. Use `import type` for type-only imports. |
| Build tool | **Vite 8** (`@vitejs/plugin-react`) | Dev server, bundling, asset handling. Config in [vite.config.ts](vite.config.ts). |
| Static site generation | **`vite-react-ssg` 0.9** | Crawls the route tree and emits one `.html` file per route (`dist/about.html`, `dist/donate.html`, …) so the site works without JS and is crawlable. Entry is [src/main.tsx](src/main.tsx) via `ViteReactSSG({ routes })`. |
| Routing | **React Router 6** (`react-router`, `react-router-dom`) | Routes are declared as data in [src/App.tsx](src/App.tsx) (`RouteRecord[]`), not JSX `<Routes>`, because `vite-react-ssg` needs the route table to pre-render. |
| `<head>` management | **`react-helmet-async`** | Per-page `<title>`, meta, OpenGraph, canonical, and JSON-LD. `HelmetProvider` lives in [src/layout/Layout.tsx](src/layout/Layout.tsx). |
| Icons | **`lucide-react`** | Social icons are hand-inlined SVG paths (see [src/components/SocialIcon.tsx](src/components/SocialIcon.tsx)); most other icons come from lucide. |
| Forms backend | **Web3Forms** (`https://api.web3forms.com`) | Serverless form handler — no backend of our own. Needs an env var (see below). |
| Linting | **Oxlint** (`oxlint`) | Config in [.oxlintrc.json](.oxlintrc.json). Rust-based, fast. Rules: `react/rules-of-hooks` (error), `react/only-export-components` (warn). |
| Fonts | Google Fonts — **Plus Jakarta Sans**, **Inter**, **Fraunces** | Loaded via `<link>` in [index.html](index.html), not bundled. |
| Hosting | **Vercel** | [vercel.json](vercel.json): `cleanUrls: true`, `trailingSlash: false`. |

**Runtime / tooling versions**

- **Node 22.x** (developed on 22.14). `@types/node` is v24 but Node 22 LTS is the target.
- **npm** is the package manager (`package-lock.json` is committed). Don't mix in yarn/pnpm.
- There is **no test runner** configured yet.

---

## 2. Getting started

```bash
# 1. Install deps
npm install

# 2. Create your local env file (see section 3)
cp .env.example .env.local
#   then edit .env.local and add your Web3Forms key

# 3. Run the dev server (http://localhost:5173)
npm run dev
```

### npm scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server with HMR. **Does not** do SSG — it's a normal SPA in dev. |
| `npm run build` | `tsc -b` (type-check the whole project) **then** `vite-react-ssg build`. Output goes to `dist/` as pre-rendered HTML + hashed assets. |
| `npm run preview` | Serve the built `dist/` locally to sanity-check the production build. |
| `npm run lint` | Run Oxlint over the repo. |

> The build **fails on any TypeScript error** because `tsc -b` runs first. Run
> `npx tsc -b` locally before pushing if you want a fast check without the full
> Vite build.

---

## 3. Environment variables

Vite only exposes variables prefixed with **`VITE_`** to client code (via
`import.meta.env.VITE_*`). Everything shipped this way ends up in the public
bundle — **never put a true secret here.**

| Variable | Required | Purpose | Where used |
| --- | --- | --- | --- |
| `VITE_WEB3FORMS_KEY` | Yes, for working forms | Web3Forms access key that authorises submissions from the Contact and Volunteer forms. | [src/hooks/useFormSubmit.ts](src/hooks/useFormSubmit.ts), [src/components/ContactForm.tsx](src/components/ContactForm.tsx), [src/components/VolunteerForm.tsx](src/components/VolunteerForm.tsx) |

### How to set it

1. Get a free key at <https://web3forms.com> — it only asks for the email address
   that form submissions should be delivered to. No account/login.
2. Create **`.env.local`** in the repo root (this file is gitignored — see
   [.gitignore](.gitignore), `*.local` and `.env.*`):

   ```
   VITE_WEB3FORMS_KEY=your-key-here
   ```
3. Restart `npm run dev` (Vite only reads env files at startup).

**Without the key:** the forms still render, but submitting logs a console error
and the request to Web3Forms fails. [src/hooks/useDemoForm.ts](src/hooks/useDemoForm.ts)
is a no-network fallback ("Thank you ✓", resets after 2.6s) used where a form is
still a placeholder.

### Deployment (Vercel)

Set `VITE_WEB3FORMS_KEY` in **Project → Settings → Environment Variables** for the
Production (and Preview) environments. Redeploy after changing it — env vars are
baked in at build time, not read at runtime.

### Hard-coded values that are *not* env vars (but you may need to change)

If you fork this for another site, these are string constants, not configuration:

- **`SITE_URL = 'https://vaghfoundation.org'`** — in
  [src/components/SEO.tsx](src/components/SEO.tsx) and
  [src/components/OrganizationJsonLd.tsx](src/components/OrganizationJsonLd.tsx).
  Used for canonical URLs, OG image URLs, and JSON-LD.
- **Organisation details** (name, email, phone, address, socials) — in
  [src/content/site.ts](src/content/site.ts) and the `PostalAddress` block of
  [src/components/OrganizationJsonLd.tsx](src/components/OrganizationJsonLd.tsx).
- **`public/robots.txt`** and **`public/sitemap.xml`** contain absolute
  `vaghfoundation.org` URLs and the route list — update by hand when routes change.

---

## 4. Project structure

```
.
├── index.html                  # Vite HTML entry — <head>, fonts, #root, theme-color
├── vite.config.ts              # Vite config (React plugin only)
├── vercel.json                 # cleanUrls + no trailing slash
├── .env.example                # Documents VITE_WEB3FORMS_KEY
├── tsconfig*.json              # app / node project references
│
├── public/                     # Copied verbatim to dist/ root
│   ├── images/                 # Photos & logos — mostly .png + .webp pairs
│   ├── favicon.ico
│   ├── robots.txt
│   └── sitemap.xml
│
├── src/
│   ├── main.tsx                # ViteReactSSG bootstrap (imports routes + main.css)
│   ├── App.tsx                 # Route table (RouteRecord[]) — the source of truth for pages
│   │
│   ├── layout/                 # Chrome shared by every page
│   │   ├── Layout.tsx          #   HelmetProvider + Header + <main><Outlet/></main> + Footer + FAB
│   │   ├── Header.tsx, MegaMenu.tsx, MobileDonateFab.tsx
│   │   ├── Footer.tsx
│   │   └── ScrollToTop.tsx     #   Reset scroll on route change
│   │
│   ├── pages/                  # One component per route: Home, About, WhatWeDo,
│   │                           #   GetInvolved, Volunteer, Contact, Donate
│   │
│   ├── components/             # Presentational building blocks (Hero, Gallery,
│   │                           #   ColourCards, FAQAccordion, ContactForm, SEO, …)
│   │
│   ├── content/                # ALL site copy, as typed data — see below
│   │   ├── types.ts            #   Interfaces for every content shape
│   │   ├── index.ts            #   Barrel re-export
│   │   ├── site.ts, nav.ts     #   Global: brand, contact info, nav + mega-menu
│   │   └── home.ts, about.ts, what-we-do.ts, get-involved.ts,
│   │       volunteer.ts, contact.ts, donate.ts
│   │
│   ├── hooks/                  # useFormSubmit (Web3Forms), useDemoForm,
│   │                           #   useEscapeKey, useLockBodyScroll, useReveal (no-op)
│   │
│   └── styles/
│       └── main.css            # Single global stylesheet — design tokens + all component CSS
│
├── mozilla-reference/          # Design research only — NOT part of the app build
└── dist/                       # Build output (gitignored)
```

### Content-driven architecture — read this before editing copy

Pages contain **almost no hard-coded text**. Each page component imports a plain
object from `src/content/<page>.ts`, and every one of those objects is typed by an
interface in [src/content/types.ts](src/content/types.ts).

- **To change wording, images, links, FAQ entries, team members, donation
  amounts, etc.** → edit the relevant `src/content/*.ts` file. You do not touch
  components.
- **To change layout or add a new kind of section** → add/adjust the interface in
  `types.ts`, then update the content file and the component together.
- Some strings support inline `<mark>…</mark>` (yellow highlighter) and `<em>`
  (ink stroke) — these are rendered safely through
  [src/components/Marked.tsx](src/components/Marked.tsx). The `MarkedText` type
  flags such fields.
- Images live in `public/images/` and are referenced by absolute path
  (`/images/foo.webp`). Many have a `.png/.jpg` + `.webp` pair; prefer `.webp`.

### Adding a page

1. Create `src/pages/MyPage.tsx` (include a `<SEO … />` block).
2. Add its copy to `src/content/my-page.ts` with a matching interface in `types.ts`.
3. Register the route in [src/App.tsx](src/App.tsx) — this is what makes
   `vite-react-ssg` emit `dist/my-page.html`.
4. Add it to `src/content/nav.ts`, `public/sitemap.xml`, and any footer lists in
   `src/content/site.ts`.

---

## 5. Styling & design system

- **One stylesheet:** [src/styles/main.css](src/styles/main.css), imported once in
  `main.tsx`. No CSS Modules, no CSS-in-JS, no Tailwind. Components use plain
  semantic class names (`.wrap`, `.section--tight`, `.btn btn--primary`).
- **Design language:** a flat, loud, graphic "vibrant" theme modelled on the
  Mozilla Foundation site — saturated edge-to-edge colour blocks, black text on
  colour, tight display type, arch-shaped corner cuts, hand-drawn ink accents,
  **zero gradients / shadows**.
- **Tokens:** CSS custom properties at the top of `main.css` (`--ink`, `--amber`,
  `--coral`, `--teal`, `--blue-deep`, `--green-deep`, `--plum`, spacing, type
  scale). These are derived from `mozilla-reference/tokens.css`; provenance is
  documented in `mozilla-reference/design-system.md`.
- `useReveal` is intentionally a **no-op** now — scroll-in animations were
  removed but the hook is kept so call sites didn't all need editing.

---

## 6. `mozilla-reference/`

Design research, **not shipped and not part of `npm run build`**. It contains a
Playwright crawler (`scrape.cjs`) that captured `mozillafoundation.org`'s computed
styles, screenshots, and assets to derive the theme, plus the distilled
`design-system.md` and `tokens.css`.

- The large captured binaries (screenshots, downloaded assets) are gitignored —
  only the scripts and the distilled docs are committed.
- Regenerate with `node mozilla-reference/scrape.cjs`. Playwright is resolved
  through `playwright-resolve.cjs` and is **not** an app dependency — you must
  have Playwright available separately to run it.

---

## 7. Deployment

- **Platform:** Vercel. Framework preset "Vite"; build command `npm run build`;
  output directory `dist`.
- [vercel.json](vercel.json) enables `cleanUrls` (serve `/about` from
  `about.html`) and disables trailing slashes — keep app links written without a
  trailing slash to match.
- Remember to configure `VITE_WEB3FORMS_KEY` in Vercel env settings (section 3).

---

## 8. Conventions & gotchas

- **Type-only imports must use `import type`** (`verbatimModuleSyntax` is on) or
  the build fails.
- **Unused locals/params fail the build** (`tsc -b` with `noUnusedLocals` /
  `noUnusedParameters`). Prefix deliberately-unused params with `_`.
- Routes are **data in `App.tsx`**, not `<Routes>` JSX — if a new page doesn't
  get pre-rendered, you probably forgot to add it there.
- `npm run dev` is a plain SPA; only `npm run build` / `npm run preview` exercise
  the static-generation path. Test SSG-sensitive changes (anything touching
  `<head>`, `window`, or `document` at module scope) against `preview`.
- `.env.local` is git-ignored; `.env.example` is the committed template. Never
  commit real keys.
