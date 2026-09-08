# Vagh Foundation — Website

Marketing / brochure website for the **Vagh Foundation**, an Ahmedabad-based NGO
working across four causes — **nourishment, learning, wellbeing, and the
environment**. It is a small, content-driven site that is **pre-rendered to static
HTML at build time** and then hydrated into a React single-page app in the
browser, so every page works without JavaScript and is fully crawlable.

- **Live domain:** <https://vaghfoundation.org>
- **Repository name:** `vaghfoundation-react`
- **Hosting:** Vercel (static output + `cleanUrls`)

---

## Table of contents

1. [What this project is](#1-what-this-project-is)
2. [Technology used](#2-technology-used)
3. [Third-party libraries & services](#3-third-party-libraries--services)
4. [Getting started](#4-getting-started)
5. [npm scripts](#5-npm-scripts)
6. [Environment variables & configuration](#6-environment-variables--configuration)
7. [Architecture & folder structure](#7-architecture--folder-structure)
8. [Content-driven architecture](#8-content-driven-architecture)
9. [Routing & static-site generation](#9-routing--static-site-generation)
10. [Forms](#10-forms)
11. [SEO & `<head>` management](#11-seo--head-management)
12. [Styling & design system](#12-styling--design-system)
13. [`mozilla-reference/`](#13-mozilla-reference)
14. [Deployment](#14-deployment)
15. [Common "how do I change…" tasks](#15-common-how-do-i-change-tasks)
16. [Conventions & gotchas](#16-conventions--gotchas)
17. [Roadmap / known gaps](#17-roadmap--known-gaps)

---

## 1. What this project is

| | |
| --- | --- |
| **Type** | Static marketing site (brochureware), 7 pages |
| **Audience** | Donors, volunteers, partners, press |
| **Content model** | All copy lives in typed data files under `src/content/` — components carry almost no hard-coded text |
| **Rendering** | Build-time SSG (one `.html` per route) + client-side hydration into a React SPA |
| **Backend** | None of our own. Contact & volunteer forms post to **Web3Forms** (a hosted form handler). Donations are a **demo form only** — no payment processing is wired up yet. |
| **Package manager** | **npm** (`package-lock.json` is committed — do not mix in yarn/pnpm) |
| **Node version** | **22.x** (developed on 22.14; 22 LTS is the target) |
| **Tests** | None configured yet |

### Pages

| Route | File | Notes |
| --- | --- | --- |
| `/` | [src/pages/Home.tsx](src/pages/Home.tsx) | Hero slider, causes mosaic, photo gallery, closing CTA. Emits Organization JSON-LD. |
| `/about` | [src/pages/About.tsx](src/pages/About.tsx) | Founder message, story, timeline, values, team tabs, FAQ, email signup. |
| `/what-we-do` | [src/pages/WhatWeDo.tsx](src/pages/WhatWeDo.tsx) | The four initiatives in depth. |
| `/get-involved` | [src/pages/GetInvolved.tsx](src/pages/GetInvolved.tsx) | Ways to help (volunteer / donate / partner). |
| `/volunteer` | [src/pages/Volunteer.tsx](src/pages/Volunteer.tsx) | Volunteer application form (Web3Forms). |
| `/contact` | [src/pages/Contact.tsx](src/pages/Contact.tsx) | Contact details + contact form (Web3Forms) + FAQ. |
| `/donate` | [src/pages/Donate.tsx](src/pages/Donate.tsx) | Amount picker + **demo** donation form, "how your gift travels" mechanism, impact list. |

There is no `404` route defined; Vercel serves its default for unknown paths.

---

## 2. Technology used

| Area | Choice | Version (from `package.json`) | Notes |
| --- | --- | --- | --- |
| UI library | **React** | `react` / `react-dom` `^19.2.7` | Function components + hooks only; no class components. |
| Language | **TypeScript** | `~6.0.2` | Strict-ish. `verbatimModuleSyntax`, `erasableSyntaxOnly`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`. Use `import type` for type-only imports. |
| Build tool | **Vite** | `^8.1.1` | Dev server, bundling, asset hashing. Config: [vite.config.ts](vite.config.ts) (React plugin only, no extra config). |
| React plugin | **@vitejs/plugin-react** | `^6.0.3` | Fast Refresh / JSX transform. |
| Static site generation | **vite-react-ssg** | `^0.9.2` | Crawls the route tree and emits one pre-rendered `.html` file per route into `dist/`. Bootstrap is [src/main.tsx](src/main.tsx): `ViteReactSSG({ routes })`. |
| Routing | **React Router** | `react-router` / `react-router-dom` `^6.30.4` | Routes are declared as **data** (`RouteRecord[]`) in [src/App.tsx](src/App.tsx), not JSX `<Routes>`, because `vite-react-ssg` needs the route table to pre-render. |
| `<head>` management | **react-helmet-async** | `^3.0.0` | Per-page `<title>`, meta, OpenGraph, Twitter card, canonical, JSON-LD. `HelmetProvider` lives in [src/layout/Layout.tsx](src/layout/Layout.tsx). |
| Icons | **lucide-react** | `^1.31.0` | Most UI icons. Social icons are hand-inlined SVG paths in [src/components/SocialIcon.tsx](src/components/SocialIcon.tsx). |
| Linting | **oxlint** | `^1.71.0` | Rust-based, fast. Config: [.oxlintrc.json](.oxlintrc.json). Plugins: `react`, `typescript`, `oxc`. Rules: `react/rules-of-hooks` = error, `react/only-export-components` = warn. |
| Node types | **@types/node** | `^24.13.2` | v24 types, but Node **22** is the runtime target. |
| React types | **@types/react** / **@types/react-dom** | `^19.2.x` | |
| Fonts | Google Fonts | — | **Plus Jakarta Sans**, **Inter**, **Fraunces**. Loaded via `<link>` in [index.html](index.html) with `preconnect`; not bundled. |
| Hosting | **Vercel** | — | [vercel.json](vercel.json): `cleanUrls: true`, `trailingSlash: false`. |

### TypeScript project layout

`tsconfig.json` is a solution file with two project references:

- [tsconfig.app.json](tsconfig.app.json) — the app (`src/**`). `target` ES2023, `lib` `["ES2023", "DOM"]`, `moduleResolution` `bundler`, `jsx` `react-jsx`, `types` `["vite/client"]`, `noEmit`.
- [tsconfig.node.json](tsconfig.node.json) — build-time files (`vite.config.ts`). `module` `nodenext`, `types` `["node"]`.

`npm run build` runs `tsc -b` (builds both references) before Vite, so **any type
error fails the build**.

---

## 3. Third-party libraries & services

### Runtime dependencies (shipped to the browser)

| Package | Purpose |
| --- | --- |
| `react`, `react-dom` | UI runtime. |
| `react-router`, `react-router-dom` | Client-side routing + the route-record API SSG consumes. |
| `react-helmet-async` | Declarative `<head>` updates per page (SSR/SSG-safe). |
| `lucide-react` | Icon set. |

> `vite-react-ssg` is a **devDependency** — it produces the static HTML at build
> time; its runtime pieces are bundled into the app output as needed.

### Dev / build dependencies

| Package | Purpose |
| --- | --- |
| `vite`, `@vitejs/plugin-react` | Build + dev server. |
| `vite-react-ssg` | Static-site generation. |
| `typescript` | Type-checking (`tsc -b`). |
| `oxlint` | Linting. |
| `@types/node`, `@types/react`, `@types/react-dom` | Type definitions. |

There is **no** state manager, CSS framework (no Tailwind), CSS-in-JS library,
data-fetching library, animation library, test framework, or component library.
Keep it that way unless there's a strong reason not to.

### External services

| Service | Used for | Auth | Notes |
| --- | --- | --- | --- |
| **Web3Forms** (`https://api.web3forms.com/submit`) | Contact form + Volunteer form submissions | `VITE_WEB3FORMS_KEY` (public access key) | No account/login needed — a key is tied to a delivery email address. See [src/hooks/useFormSubmit.ts](src/hooks/useFormSubmit.ts). |
| **Google Fonts** (`fonts.googleapis.com` / `fonts.gstatic.com`) | Web fonts | none | `<link>` in [index.html](index.html). |
| **Vercel** | Hosting / CI / CDN | Vercel project | Build command `npm run build`, output `dist/`. |
| **Google** (schema.org JSON-LD) | Rich results / Knowledge Panel | none | `NGO` structured data emitted on the Home page — [src/components/OrganizationJsonLd.tsx](src/components/OrganizationJsonLd.tsx). |

No analytics, cookies, tag manager, or tracking scripts are currently included.

---

## 4. Getting started

```bash
# 1. Install dependencies
npm install

# 2. Create your local env file
cp .env.example .env.local
#    then edit .env.local and add your Web3Forms key (see section 6)

# 3. Start the dev server  →  http://localhost:5173
npm run dev
```

Requirements: **Node 22.x** and **npm**. Vite's dev server defaults to port
**5173**.

---

## 5. npm scripts

| Script | Command | What it does |
| --- | --- | --- |
| `npm run dev` | `vite` | Dev server with HMR. Runs as a **plain SPA** — it does **not** exercise the SSG path. |
| `npm run build` | `tsc -b && vite-react-ssg build` | Type-checks the whole project, then builds the static site. Output → `dist/` (pre-rendered `.html` per route + hashed assets). **Fails on any TS error.** |
| `npm run preview` | `vite preview` | Serves the built `dist/` locally to sanity-check the production build (this is the only local way to test SSG output). |
| `npm run lint` | `oxlint` | Runs Oxlint over the repo. |

> Fast local check without a full build: `npx tsc -b`.

---

## 6. Environment variables & configuration

### Environment variables

Vite only exposes variables prefixed with **`VITE_`** to client code, via
`import.meta.env.VITE_*`. Everything exposed this way is **baked into the public
bundle at build time** — never put a real secret here.

| Variable | Required? | Purpose | Where used |
| --- | --- | --- | --- |
| `VITE_WEB3FORMS_KEY` | Required for working Contact / Volunteer forms | Web3Forms public access key that authorises form submissions | [src/hooks/useFormSubmit.ts](src/hooks/useFormSubmit.ts), [src/components/ContactForm.tsx](src/components/ContactForm.tsx), [src/components/VolunteerForm.tsx](src/components/VolunteerForm.tsx) |

That is the **only** environment variable in the project. The committed template
is [.env.example](.env.example).

#### How to set it locally

1. Get a free key at <https://web3forms.com> (it only asks for the email address
   that submissions should be delivered to — no account).
2. Create **`.env.local`** in the repo root — it is gitignored (see
   [.gitignore](.gitignore): `*.local`, `.env`, `.env.*`, with `!.env.example`):

   ```
   VITE_WEB3FORMS_KEY=your-key-here
   ```
3. Restart `npm run dev` (Vite reads env files only at startup).

**Without the key:** the Contact/Volunteer forms still render, but submitting
logs a console error and the request to Web3Forms fails.

#### How to set it on Vercel

Set `VITE_WEB3FORMS_KEY` under **Project → Settings → Environment Variables** for
**Production** (and **Preview**). **Redeploy after changing it** — env vars are
compiled in at build time, not read at runtime.

### Configuration files

| File | Controls |
| --- | --- |
| [vite.config.ts](vite.config.ts) | Vite plugins (currently just `@vitejs/plugin-react`). |
| [vercel.json](vercel.json) | `cleanUrls: true` (serve `/about` from `about.html`), `trailingSlash: false`. |
| [index.html](index.html) | HTML shell: `<head>`, charset, viewport, `theme-color` (`#F06C13`), favicon / apple-touch-icon, font `<link>`s, `#root`, module script. |
| [.oxlintrc.json](.oxlintrc.json) | Lint plugins + rules. |
| [tsconfig*.json](tsconfig.json) | Compiler options / project references. |
| `.env.local` (gitignored) | Local secrets/keys. |

### Hard-coded values that are *not* env vars (but you may need to change)

These are string constants in code/data, not configuration. If this template is
reused for another site, update them by hand:

- **`SITE_URL = 'https://vaghfoundation.org'`** — duplicated in
  [src/components/SEO.tsx](src/components/SEO.tsx) and
  [src/components/OrganizationJsonLd.tsx](src/components/OrganizationJsonLd.tsx).
  Used for canonical URLs, OG image URLs, and JSON-LD.
- **Organisation details** (brand, email, phone, address, socials, footer copy) —
  [src/content/site.ts](src/content/site.ts), plus the hand-written
  `PostalAddress` block in
  [src/components/OrganizationJsonLd.tsx](src/components/OrganizationJsonLd.tsx).
- **Navigation & mega-menu** — [src/content/nav.ts](src/content/nav.ts).
- **[public/robots.txt](public/robots.txt)** and
  **[public/sitemap.xml](public/sitemap.xml)** contain absolute
  `vaghfoundation.org` URLs and an explicit route list — update by hand whenever
  routes change.
- **`theme-color`** meta (`#F06C13`) in [index.html](index.html).

---

## 7. Architecture & folder structure

### High-level flow

```
index.html
  └─ loads /src/main.tsx
       └─ ViteReactSSG({ routes })          ← from src/App.tsx
            routes[0] = { path: '/', element: <Layout/>, children: [ Home, About, … ] }

Build time  (npm run build):
  tsc -b  →  type-check
  vite-react-ssg build  →  render every route to dist/<route>.html + hydration bundle

Runtime  (browser):
  static HTML paints instantly  →  React hydrates  →  client-side routing takes over
```

### `Layout` (rendered once, preserved across navigations)

[src/layout/Layout.tsx](src/layout/Layout.tsx):

```
<HelmetProvider>
  <ScrollToTop/>                 reset scroll on route change
  <a class="skip-link">          accessibility skip link
  <Header/>                      logo, primary nav, MegaMenu
  <main id="main-content">
    <Outlet/>                    ← the current page
  </main>
  <Footer/>
  <MobileDonateFab/>             floating "Donate" button on small screens
</HelmetProvider>
```

### Folder tree

```
.
├── index.html                  # Vite HTML entry (head, fonts, #root, theme-color)
├── vite.config.ts              # Vite config — React plugin only
├── vercel.json                 # cleanUrls + no trailing slash
├── .env.example                # Documents VITE_WEB3FORMS_KEY (copy to .env.local)
├── .oxlintrc.json              # Oxlint plugins + rules
├── tsconfig.json               # Solution file → references app + node
├── tsconfig.app.json           # TS config for src/**
├── tsconfig.node.json          # TS config for vite.config.ts
├── package.json                # Deps + scripts
├── package-lock.json           # Committed lockfile (npm)
│
├── public/                     # Copied verbatim to dist/ root
│   ├── images/                 #   Photos & logos — mostly .png/.jpg + .webp pairs
│   ├── favicon.ico
│   ├── robots.txt              #   Hand-maintained; absolute URLs
│   └── sitemap.xml             #   Hand-maintained; one <url> per route
│
├── src/
│   ├── main.tsx                # ViteReactSSG bootstrap (imports routes + main.css)
│   ├── App.tsx                 # Route table (RouteRecord[]) — source of truth for pages
│   │
│   ├── layout/                 # Chrome shared by every page
│   │   ├── Layout.tsx          #   HelmetProvider + Header + <main><Outlet/></main> + Footer + FAB
│   │   ├── Header.tsx
│   │   ├── MegaMenu.tsx
│   │   ├── MobileDonateFab.tsx
│   │   ├── Footer.tsx
│   │   └── ScrollToTop.tsx     #   Scroll to top on route change
│   │
│   ├── pages/                  # One component per route
│   │   ├── Home.tsx  About.tsx  WhatWeDo.tsx  GetInvolved.tsx
│   │   └── Volunteer.tsx  Contact.tsx  Donate.tsx
│   │
│   ├── components/             # Presentational building blocks (see catalog below)
│   │
│   ├── content/                # ALL site copy, as typed data
│   │   ├── types.ts            #   Interfaces for every content shape
│   │   ├── index.ts            #   Barrel re-export (site, nav, home, about, …)
│   │   ├── site.ts             #   Brand, contact info, footer, socials
│   │   ├── nav.ts              #   Primary nav + mega-menu
│   │   ├── causes.ts           #   Shared "four causes" data
│   │   └── home.ts about.ts what-we-do.ts get-involved.ts
│   │       volunteer.ts contact.ts donate.ts
│   │
│   ├── hooks/                  # Small custom hooks (see below)
│   │
│   └── styles/
│       └── main.css            # Single global stylesheet — design tokens + all component CSS
│
├── mozilla-reference/          # Design research only — NOT part of the app build
├── concept-home.html           # Standalone HTML concept mock (not part of the build)
└── dist/                       # Build output (gitignored)
```

### Component catalog (`src/components/`)

Presentational, mostly stateless. Grouped roughly by role:

| Group | Components |
| --- | --- |
| Page scaffolding | `PageHeader`, `PageLead`, `SectionHead`, `SlabRow`, `StatementQuote` |
| Hero / home | `Hero`, `CausesMosaic`, `CauseBand`, `ColourCards`, `FeatureCard`, `Initiative`, `Mechanism` |
| Media | `Gallery`, `Marquee`, `Doodle`, `ArrowRight` |
| People | `FounderSpotlight`, `TeamGrid`, `TeamTabs`, `ValuesGrid`, `HistoryTimeline` |
| Content util | `Marked` (renders safe inline `<mark>`/`<em>`), `Reveal` (uses `useReveal`) |
| Forms | `ContactForm`, `VolunteerForm`, `DonateForm`, `EmailSignup` (+ `EmailSignupForm`) |
| SEO | `SEO`, `OrganizationJsonLd` |
| Social | `SocialIcon`, `ShareMenu` |
| Misc | `FAQAccordion`, `ContactRows`, `Brand`, `CauseBand` |

### Hooks (`src/hooks/`)

| Hook | Purpose |
| --- | --- |
| `useFormSubmit` | Submits a `<form>` to Web3Forms via `FormData` (every named field is sent automatically). Returns `{ state, onSubmit, sending, sent, error }`. Resets 3.2s after success. |
| `useDemoForm` | Client-only fake submit — swaps the button to "Thank you ✓", resets after 2.6s, no network. Used by the Donate form. |
| `useEscapeKey(active, onEscape)` | Calls `onEscape` on <kbd>Esc</kbd> while `active`. SSR-safe. |
| `useLockBodyScroll(locked)` | Locks `<body>` scroll while `locked` (menus/overlays). SSR-safe. |
| `useReveal()` | **No-op** now — returns a ref. Scroll-in animations were removed; the hook is kept so call sites didn't all need editing. |

---

## 8. Content-driven architecture

**Pages contain almost no hard-coded text.** Each page component imports a plain
typed object from `src/content/<page>.ts`, and every one of those objects is
typed by an interface in [src/content/types.ts](src/content/types.ts)
(`HomePage`, `AboutPage`, `WhatWeDoPage`, `GetInvolvedPage`, `VolunteerPage`,
`ContactPage`, `DonatePage`, plus shared building blocks like `Slide`, `Pillar`,
`FAQItem`, `TeamMember`, `GalleryTile`, `MechanismData`, …).

- **Change wording / images / links / FAQ entries / team members / donation
  amounts** → edit the relevant `src/content/*.ts` file. You do not touch
  components.
- **Change layout or add a new kind of section** → update the interface in
  `types.ts`, then update the content file and the component together.
- Some string fields support inline **`<mark>…</mark>`** (highlighter) and
  **`<em>…</em>`** (ink stroke), rendered safely through
  [src/components/Marked.tsx](src/components/Marked.tsx). The `MarkedText` type
  alias flags such fields.
- Images live in `public/images/` and are referenced by **absolute path**
  (`/images/foo.webp`). Many assets have a `.png`/`.jpg` + `.webp` pair — prefer
  `.webp`.
- [src/content/index.ts](src/content/index.ts) is a barrel that re-exports every
  content object and `export type * from './types'`.

---

## 9. Routing & static-site generation

- Routes are **data**, not JSX. [src/App.tsx](src/App.tsx) exports
  `routes: RouteRecord[]` — a single `/` route rendering `<Layout/>`, with one
  child per page. `vite-react-ssg` reads this table to know which pages to
  pre-render.
- Pages are imported **directly** (not `React.lazy`) — the whole site is a
  handful of small pages, so one bundle avoids an extra round-trip on client-side
  navigation.
- `npm run dev` is a plain SPA. Only `npm run build` / `npm run preview` run the
  static-generation path. **Test anything that touches `<head>`, `window`, or
  `document` at module scope against `npm run preview`.**

### Adding a page

1. Create `src/pages/MyPage.tsx` — include a `<SEO … />` block.
2. Add its copy to `src/content/my-page.ts` with a matching interface in
   [src/content/types.ts](src/content/types.ts); optionally re-export from
   [src/content/index.ts](src/content/index.ts).
3. Register the route in [src/App.tsx](src/App.tsx) — this is what makes
   `vite-react-ssg` emit `dist/my-page.html`.
4. Add it to [src/content/nav.ts](src/content/nav.ts),
   [public/sitemap.xml](public/sitemap.xml), and any footer lists in
   [src/content/site.ts](src/content/site.ts).

---

## 10. Forms

| Form | Component | Mechanism | Sends a network request? |
| --- | --- | --- | --- |
| Contact | [src/components/ContactForm.tsx](src/components/ContactForm.tsx) | `useFormSubmit` → Web3Forms | **Yes** — needs `VITE_WEB3FORMS_KEY` |
| Volunteer | [src/components/VolunteerForm.tsx](src/components/VolunteerForm.tsx) | `useFormSubmit` → Web3Forms | **Yes** — needs `VITE_WEB3FORMS_KEY` |
| Donate | [src/components/DonateForm.tsx](src/components/DonateForm.tsx) | `useDemoForm` | **No** — demo only, "payment processing is not yet connected" |
| Email signup (About page) | `EmailSignupForm` in [src/components/EmailSignup.tsx](src/components/EmailSignup.tsx) | inline demo state | **No** — fake "Thank you ✓", resets after 2.6s |

**Web3Forms details:** the form posts `FormData` to
`https://api.web3forms.com/submit`. Every input with a `name` is included
automatically — new fields need no code change. Hidden fields provide
`access_key`, a `subject` line, and a `botcheck` honeypot. On failure the form
shows an inline error note.

---

## 11. SEO & `<head>` management

- Every page renders `<SEO title="…" description="…" path="…" />`
  ([src/components/SEO.tsx](src/components/SEO.tsx)), which sets `<title>` as
  `"{title} | Vagh Foundation"`, meta description, `robots`, full OpenGraph +
  Twitter card tags, and `<link rel="canonical">`. OG/Twitter image URLs are
  forced absolute against `SITE_URL`.
- The Home page also renders
  [src/components/OrganizationJsonLd.tsx](src/components/OrganizationJsonLd.tsx) —
  schema.org `NGO` JSON-LD (name, logo, contact, postal address, `sameAs`
  socials).
- `react-helmet-async`'s `HelmetProvider` is mounted once in `Layout` so per-page
  `<head>` updates don't remount it.
- [public/robots.txt](public/robots.txt) allows everything and points at the
  sitemap; [public/sitemap.xml](public/sitemap.xml) lists all 7 routes with
  `changefreq`/`priority` — **both are maintained by hand.**

---

## 12. Styling & design system

- **One stylesheet:** [src/styles/main.css](src/styles/main.css), imported once
  in `main.tsx`. No CSS Modules, no CSS-in-JS, no Tailwind. Components use plain
  semantic class names (`.wrap`, `.section--tight`, `.btn btn--primary`,
  `.band band--amber`).
- **Design language:** a flat, loud, graphic "vibrant" theme modelled on the
  Mozilla Foundation site — saturated edge-to-edge colour blocks, black text on
  colour, tight display type, arch-shaped corner cuts, hand-drawn ink accents,
  **zero gradients / shadows**.
- **Design tokens:** CSS custom properties at the top of `main.css` (`--ink`,
  `--amber`, `--coral`, `--teal`, `--blue-deep`, `--green-deep`, `--plum`,
  spacing scale, type scale). Provenance is documented in
  `mozilla-reference/design-system.md` / `mozilla-reference/tokens.css`.
- **Fonts:** Plus Jakarta Sans (body/UI), Inter (secondary), Fraunces (display
  italic accents) — loaded via `<link>` in [index.html](index.html).
- `useReveal` is intentionally a **no-op** — scroll-in animations were removed.

---

## 13. `mozilla-reference/`

Design research. **Not shipped, not part of `npm run build`.** It contains a
Playwright crawler (`scrape.cjs`, plus `probe.cjs` / `retry-failed.cjs`) that
captured `mozillafoundation.org`'s computed styles, HTML snapshots, screenshots
and assets to derive the theme, plus the distilled `design-system.md`,
`community-spotlight-design.md`, `tokens.css`, and `tokens.json`.

- **Committed:** the `.cjs` scripts, the distilled docs, `output/html/*.html`
  snapshots, `output/*.json` reports, `tokens.css` / `tokens.json`.
- **Gitignored:** the heavy captured binaries — `output/screenshots/`,
  `output/screenshots-mobile/`, `output/tiles/`, `output/assets/` (~66 MB).
- Regenerate with `node mozilla-reference/scrape.cjs`. Playwright is resolved via
  `playwright-resolve.cjs` and is **not** an app dependency — you must have
  Playwright available separately to run it.

---

## 14. Deployment

- **Platform:** Vercel. Framework preset **Vite**; build command
  `npm run build`; output directory `dist`.
- [vercel.json](vercel.json) enables `cleanUrls` (serve `/about` from
  `about.html`) and disables trailing slashes — write in-app links **without** a
  trailing slash to match.
- Configure `VITE_WEB3FORMS_KEY` in Vercel env settings for Production and
  Preview, then **redeploy** (env is compiled in at build time).
- The build **fails on any TypeScript error** (`tsc -b` runs before Vite).

---

## 15. Common "how do I change…" tasks

| I want to… | Edit |
| --- | --- |
| Change page copy / headings / images / links | `src/content/<page>.ts` |
| Change contact email / phone / address / socials | [src/content/site.ts](src/content/site.ts) **and** the `PostalAddress` block in [src/components/OrganizationJsonLd.tsx](src/components/OrganizationJsonLd.tsx) |
| Change the nav or mega-menu | [src/content/nav.ts](src/content/nav.ts) |
| Change footer columns / tagline / copyright | [src/content/site.ts](src/content/site.ts) |
| Change donation amount presets | `amountChips` / `defaultChip` in [src/content/donate.ts](src/content/donate.ts) |
| Change FAQ entries | the `faq.items` array in the relevant `src/content/*.ts` |
| Add / change a colour or spacing token | top of [src/styles/main.css](src/styles/main.css) |
| Add a page | see [section 9](#9-routing--static-site-generation) |
| Change the site domain | `SITE_URL` in [SEO.tsx](src/components/SEO.tsx) + [OrganizationJsonLd.tsx](src/components/OrganizationJsonLd.tsx), plus [robots.txt](public/robots.txt) / [sitemap.xml](public/sitemap.xml) |
| Point forms at a different inbox | create a new Web3Forms key for that email, update `VITE_WEB3FORMS_KEY` (locally + Vercel) |
| Wire up real donations | replace `useDemoForm` in [DonateForm.tsx](src/components/DonateForm.tsx) with a real payment integration |
| Change fonts | the Google Fonts `<link>` in [index.html](index.html) + font-family tokens in `main.css` |

---

## 16. Conventions & gotchas

- **Type-only imports must use `import type`** (`verbatimModuleSyntax` is on) or
  the build fails.
- **Unused locals/params fail the build** (`noUnusedLocals` /
  `noUnusedParameters`). Prefix a deliberately-unused param with `_`.
- **`erasableSyntaxOnly`** is on — no enums or parameter properties; use plain
  types / const objects.
- Routes are **data in `App.tsx`**, not `<Routes>` JSX. If a new page isn't
  pre-rendered, you probably forgot to add it there.
- `npm run dev` is a plain SPA. Only `build` / `preview` exercise SSG — test
  `<head>` / `window` / `document` changes against `preview`.
- `.env.local` is gitignored; `.env.example` is the committed template. **Never
  commit real keys.** Nothing in `VITE_*` is secret — it ships in the bundle.
- `robots.txt` and `sitemap.xml` are **not generated** — update them by hand when
  routes change.
- Don't add heavyweight dependencies (state managers, CSS frameworks, animation
  libs) without a clear reason — the site is deliberately minimal.

---

## 17. Roadmap / known gaps

- **Donations are a demo form only** — no payment processor is connected.
- **No automated tests** and no CI test step.
- **Social links are placeholders** (`href: '#'` in
  [src/content/site.ts](src/content/site.ts)); JSON-LD `sameAs` filters these out
  until real URLs are added.
- `SITE_URL` is duplicated in two files rather than centralised.
- `sitemap.xml` / `robots.txt` are hand-maintained rather than generated at build
  time.
