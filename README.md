<div align="center">
  <img src="public/assets/github-banner.png" alt="OSJA — Everything you need. One place." width="100%" />

  <br /><br />

  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/brand/osja-logo.svg" />
    <source media="(prefers-color-scheme: light)" srcset="public/brand/osja-logo-dark.svg" />
    <img src="public/brand/osja-logo.svg" alt="OSJA logo" height="44" />
  </picture>

  <br /><br />

  <p><strong>Everything you need. One place.</strong></p>
  <p>Discover a growing collection of useful digital tools designed to make everyday tasks simpler, faster, and more accessible. Inspired by <em>Ojas</em> (ओजस्) — vitality, strength, and clarity.</p>

  <p>
    <a href="https://toolioproject.vercel.app"><strong>Live Website →</strong></a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=next.js&logoColor=white" alt="Next.js 15" />
    <img src="https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5.9" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/Tools-102-18181B?style=flat-square" alt="102 Tools" />
    <img src="https://img.shields.io/badge/Languages-English_%26_Khmer-27272A?style=flat-square" alt="English and Khmer" />
    <img src="https://img.shields.io/badge/PWA-Ready-10B981?style=flat-square" alt="PWA Ready" />
    <img src="https://img.shields.io/badge/License-MIT-52525B?style=flat-square" alt="MIT License" />
  </p>

  <p>
    <a href="#highlights">Highlights</a> ·
    <a href="#tool-categories-102-tools">Categories</a> ·
    <a href="#tech-stack">Tech Stack</a> ·
    <a href="#getting-started">Getting Started</a> ·
    <a href="#deployment">Deployment</a> ·
    <a href="#install-as-an-app">PWA &amp; APK</a> ·
    <a href="#contributing">Contributing</a>
  </p>
</div>

---

## About OSJA

**OSJA** is a fast, privacy-first digital utility platform built with Next.js 15 and React 19. Designed to replace cluttered, ad-heavy websites with a single calm workspace, OSJA brings **102 genuinely functional tools across 11 categories** together in **English and Khmer** with zero mandatory accounts or subscriptions.

- **Website**: [https://toolioproject.vercel.app](https://toolioproject.vercel.app)

---

## Highlights

- **Privacy-First Architecture** — Most utilities process files directly inside your browser using native Web APIs and WebAssembly (`pdf-lib`, `pdfjs-dist`, `@ffmpeg/ffmpeg`, `heic2any`, `browser-image-compression`, `qrcode`, `terser`), keeping documents and media on your device.
- **102 Tools in 11 Categories** — Covers PDF, image, audio, video, public-URL media helpers, text processing, developer tools, calculators, design tokens, social utilities, and Cambodia-specific utilities.
- **Full Bilingual Experience (EN / KM)** — Seamless switching between English and Khmer paired with **Noto Sans Khmer** typography and localized labels across the interface.
- **Installable PWA** — Ships with `app/manifest.ts`, service worker (`public/sw.js`), standard and maskable icons, Apple Touch Icon, and multi-size favicons.
- **Fast & Modular Performance** — Heavy processing engines load lazily on demand when a specific tool opens, keeping mobile and desktop navigation fast.
- **Local Workspace Controls** — Browser-local Favorites, Recent tools & processing history, editable USD/KHR reference rate, global `Ctrl+K` quick search, and in-app `/changelog`.

---

## Tool Categories (102 Tools)

| Category | Count | Primary Registry |
| :--- | :---: | :--- |
| **Image Tools** | 19 | `lib/tools-registry.ts`, `lib/media-tools-registry.ts` |
| **Video Tools** | 14 | `lib/media-tools-registry.ts` |
| **Audio Tools** | 12 | `lib/media-tools-registry.ts` |
| **Cambodia & Productivity** | 10 | `lib/tools-registry.ts` |
| **Developer Tools** | 9 | `lib/tools-registry.ts` |
| **PDF & Documents** | 8 | `lib/tools-registry.ts` |
| **Calculators** | 8 | `lib/tools-registry.ts` |
| **Text & Writing** | 7 | `lib/tools-registry.ts` |
| **Media Downloader** | 5 | `lib/media-tools-registry.ts` |
| **Design & Color** | 5 | `lib/tools-registry.ts` |
| **Social Media** | 5 | `lib/tools-registry.ts` |
| **Total** | **102** | **11 categories** |

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 15 (App Router, `output: 'standalone'`) & React 19 |
| **Language** | TypeScript 5.9 |
| **Styling & Motion** | Tailwind CSS v4, `motion`, `lucide-react` |
| **Typography** | Plus Jakarta Sans, JetBrains Mono, Noto Sans Khmer (`next/font/google`) |
| **Media & Documents** | `@ffmpeg/ffmpeg`, `pdf-lib`, `pdfjs-dist`, `heic2any`, `browser-image-compression` |
| **Utilities** | `qrcode`, `terser`, `clsx`, `tailwind-merge`, `@vercel/analytics` |
| **Quality & CI** | ESLint 9, TypeScript strict check, Node test runner (`tsx --test`), GitHub Actions |

---

## Getting Started

### Prerequisites

- **Node.js 20+** (or **Bun** — `bun.lock` is included)

### Installation

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd OSJA

# 2. Install dependencies
npm install
# or: bun install

# 3. Configure environment variables
cp .env.example .env.local

# 4. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the production bundle |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint across the workspace |
| `npm run clean` | Remove Next.js build cache (`next clean`) |

### Unit Tests

```bash
npx tsx --test lib/utils/media-math.test.ts lib/utils/text-math.test.ts
```

---

## Environment Variables

Copy `.env.example` to `.env.local` and configure only what your deployment needs:

| Variable | Description |
| :--- | :--- |
| `GEMINI_API_KEY` | Server-side key for optional AI-powered endpoints (never exposed to the client) |
| `APP_URL` | Public origin URL where the app is hosted |

---

## Deployment

OSJA is ready for zero-config deployment on **Vercel** or any Node.js hosting platform supporting Next.js 15:

1. Push your branch to GitHub.
2. Connect the repository in **Vercel** (build command: `npm run build`, output: Next.js default).
3. Configure any optional environment variables in your Vercel project settings.
4. Set `NEXT_PUBLIC_SITE_URL` only if overriding the default canonical origin (`https://toolioproject.vercel.app`).

---

## Project Structure

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/          # Bug report, feature request & config
│   ├── workflows/ci.yml         # Typecheck, lint, unit tests & production build
│   ├── dependabot.yml           # Weekly npm & GitHub Actions dependency updates
│   └── pull_request_template.md # PR verification checklist
├── app/
│   ├── api/media/               # Server-side media helper routes (inspect, extract-images, proxy)
│   ├── about/                   # About page
│   ├── categories/              # Browse tools by category
│   ├── changelog/               # Release history & updates
│   ├── favorites/               # Saved favorite tools
│   ├── privacy/                 # Privacy policy page
│   ├── recent/                  # Recently used tools
│   ├── settings/                # Language, preferences & PWA install card
│   ├── tools/                   # All tools catalog & dynamic tool pages
│   ├── manifest.ts              # PWA Web App Manifest
│   ├── robots.ts                # Robots rules
│   ├── sitemap.ts               # Dynamic sitemap
│   ├── layout.tsx               # Root layout, fonts & metadata
│   └── globals.css              # Tailwind v4 imports & design tokens
├── components/
│   ├── common/                  # BrandLogo, ToolCard, ToolWorkbench, PWA controls, toasts
│   ├── layout/                  # AppShell, SiteHeader, SiteFooter
│   ├── pages/                   # Page client views
│   ├── providers/               # Context providers (language, storage, theme)
│   ├── search/                  # Global Ctrl+K command palette
│   └── tools/                   # 102 modular tool components & dynamic ToolLoader
├── lib/
│   ├── media/                   # Media processing helpers
│   ├── server/                  # Server-only utilities
│   ├── translations/            # English (en.ts) & Khmer (km.ts) dictionaries
│   ├── utils/                   # Pure utility modules & unit tests
│   ├── changelog.ts             # Structured changelog entries
│   ├── media-tools-registry.ts  # 42 audio, video, image & downloader tools
│   ├── seo.ts                   # Metadata, canonical URLs & JSON-LD builders
│   ├── storage.ts               # Local favorites/recent storage helpers
│   └── tools-registry.ts        # 60 core productivity & utility tools
└── public/
    ├── assets/                  # GitHub social preview banner (1280x640)
    ├── brand/                   # OSJA SVG & high-res PNG brand variations (dark & light)
    ├── favicon* / apple-touch*  # Multi-size favicons (SVG, ICO, 48–192 PNG) & iOS icon
    ├── pwa-*.png                # Standard & maskable PWA icons
    └── sw.js                    # Service worker
```

---

## Install as an App

OSJA is a full **Progressive Web App (PWA)**:

- **Desktop (Chrome / Edge)**: Click the install button in the header or visit **Settings → Install as App**.
- **Android (Chrome)**: Open the site, tap the install banner or menu → **Add to Home screen**.
- **iOS (Safari)**: Tap **Share → Add to Home Screen**.
- **Android APK Packaging**: Because OSJA ships with `manifest.ts`, a service worker, and maskable PNG icons, you can package the deployed URL as an Android APK/AAB anytime using [PWABuilder](https://www.pwabuilder.com/).

---

## Brand Assets

Original OSJA vector and raster assets live under `public/brand/`:

- `public/brand/osja-logo.svg` / `osja-logo-1600.png` — Primary lockup (light on dark)
- `public/brand/osja-logo-dark.svg` / `osja-logo-dark-1600.png` — Primary lockup (dark on light)
- `public/brand/osja-symbol.svg` / `osja-symbol-1024.png` — Symbol only (light)
- `public/brand/osja-symbol-dark.svg` / `osja-symbol-dark-1024.png` — Symbol only (dark)
- `public/assets/github-banner.png` — Repository social preview card (`1280×640`)

---

## Contributing & Community

- Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.
- Review [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) for community expectations.
- Report security issues privately following [SECURITY.md](SECURITY.md).
- Track releases anytime on `/changelog`.

## Contact

Have feedback, tool ideas, or need support? Reach out on [Facebook](https://www.facebook.com/share/1FNTASFSpL/?mibextid=wwXIfr).

## License

Released under the [MIT License](LICENSE).
