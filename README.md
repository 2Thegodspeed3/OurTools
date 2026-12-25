<div align="center">
  <img src="public/assets/github-banner.png" alt="Toolio — Everything you need. One place." width="100%" />

  <br />

  <h1>Toolio</h1>
  <p><strong>Everything you need. One place.</strong></p>
  <p>102 free, privacy-first online tools in English and Khmer — built as a fast, installable Next.js 15 Progressive Web App.</p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=next.js&logoColor=white" alt="Next.js 15" />
    <img src="https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5.9" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/Tools-102-8B5CF6?style=flat-square" alt="102 Tools" />
    <img src="https://img.shields.io/badge/Languages-English_%26_Khmer-A78BFA?style=flat-square" alt="English and Khmer" />
    <img src="https://img.shields.io/badge/PWA-Ready-10B981?style=flat-square" alt="PWA Ready" />
    <img src="https://img.shields.io/badge/License-MIT-6F6C7D?style=flat-square" alt="MIT License" />
  </p>

  <p>
    <a href="#highlights">Highlights</a> ·
    <a href="#tool-collection-102-tools">Tools</a> ·
    <a href="#getting-started">Getting Started</a> ·
    <a href="#project-structure">Structure</a> ·
    <a href="#install-as-an-app">PWA &amp; APK</a> ·
    <a href="#contributing">Contributing</a>
  </p>
</div>

---

## Highlights

- **Privacy-First Processing** — Most tools run directly in your browser using WebAssembly and client-side libraries (`pdf-lib`, `pdfjs-dist`, `@ffmpeg/ffmpeg`, `heic2any`, `browser-image-compression`, `qrcode`, `terser`), so your files stay on your device.
- **102 Tools in 11 Categories** — From PDF merging and FFmpeg media conversion to developer formatters, calculators, social utilities, and Cambodia-specific tools.
- **Full Bilingual Support (EN / KM)** — Built-in English and Khmer interface with **Noto Sans Khmer** typography and localized labels across the app.
- **Installable PWA** — Includes Web App Manifest (`app/manifest.ts`), service worker (`public/sw.js`), standard and maskable icons, Apple touch icon, and an in-app install button.
- **Fast & Responsive UI** — Heavy tool components are dynamically loaded on demand, styled on a midnight dark workspace (`#050507` / `#111018` / `#8B5CF6` / `#E5E7F2`) that works cleanly from `360px` phones to widescreen desktops.
- **Local Workspace Features** — Favorites, recent tools history, settings, in-app changelog (`/changelog`), and global quick search.

---

## Tool Collection (102 Tools)

| Category | Count | Registry |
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

- **Node.js 20+** (or **Bun** — this repository includes `bun.lock`)

### Installation

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd toolio

# 2. Install dependencies
bun install
# or: npm install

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
| `APP_URL` | Public URL where the app is hosted (used for self-referential links and API endpoints) |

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
│   ├── changelog/               # App release history & updates
│   ├── favorites/               # Saved favorite tools
│   ├── privacy/                 # Privacy policy page
│   ├── recent/                  # Recently used tools
│   ├── settings/                # Language, preferences & PWA install card
│   ├── tools/                   # All tools catalog & dynamic tool route pages
│   ├── manifest.ts              # PWA Web App Manifest
│   ├── robots.ts                # Robots metadata
│   ├── sitemap.ts               # Dynamic sitemap
│   ├── layout.tsx               # Root layout, fonts & metadata
│   └── globals.css              # Tailwind v4 imports & design tokens
├── components/
│   ├── common/                  # Shared UI, ToolCard, ToolWorkbench, PWA controls, toasts
│   ├── layout/                  # AppShell, SiteHeader, SiteFooter
│   ├── pages/                   # Home & All Tools client views
│   ├── providers/               # Context providers (language, storage, theme)
│   ├── search/                  # Global tool search
│   └── tools/                   # Modular tool components & dynamic ToolLoader
├── lib/
│   ├── media/                   # Media processing helpers
│   ├── server/                  # Server-only utilities
│   ├── translations/            # English (en.ts) & Khmer (km.ts) dictionaries
│   ├── utils/                   # Pure utility modules & unit tests
│   ├── changelog.ts             # Structured changelog entries
│   ├── media-tools-registry.ts  # 42 audio, video, image & downloader tools
│   ├── storage.ts               # Local favorites/recent storage helpers
│   └── tools-registry.ts        # 60 core productivity & utility tools
└── public/
    ├── assets/                  # Branding assets & GitHub banner
    ├── sw.js                    # Service worker
    ├── pwa-192x192.png          # PWA icon (192x192)
    ├── pwa-512x512.png          # PWA icon (512x512)
    ├── pwa-maskable-512x512.png # Maskable icon with safe-zone padding
    └── apple-touch-icon.png     # iOS home screen icon (180x180)
```

---

## Install as an App

Toolio is a full **Progressive Web App (PWA)**:

- **Desktop (Chrome / Edge)**: Click the install button in the header or go to **Settings → Install as App**.
- **Android (Chrome)**: Open the site, tap the install banner or menu → **Add to Home screen**.
- **iOS (Safari)**: Tap **Share → Add to Home Screen**.
- **Android APK Packaging**: Because Toolio ships with a valid `manifest.ts`, service worker, and maskable PNG icons, you can package your deployed URL as an Android APK/AAB anytime using [PWABuilder](https://www.pwabuilder.com/).

---

## Repository Hygiene

- **CI Pipeline**: `.github/workflows/ci.yml` runs TypeScript typechecking (`tsc --noEmit`), ESLint, unit tests, and a production Next.js build on pushes and pull requests to `main`.
- **Dependency Updates**: `.github/dependabot.yml` checks npm and GitHub Actions dependencies weekly.
- **Templates**: Structured bug reports, feature requests, and PR checklists live under `.github/`.
- **Social Preview Tip**: Upload `public/assets/github-banner.png` (`1280×640`) under **GitHub Settings → Social preview** to give shared links the matching dark card artwork.

---

## Contributing & Community

- Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.
- Review [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) for community expectations.
- Report security issues privately following [SECURITY.md](SECURITY.md).
- View app updates anytime on the built-in `/changelog` page.

## Contact

Have feedback, tool ideas, or need support? Reach out on [Facebook](https://www.facebook.com/share/1FNTASFSpL/?mibextid=wwXIfr).

## License

Released under the [MIT License](LICENSE).
