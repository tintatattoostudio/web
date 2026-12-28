# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js 16 website for Tinta Tattoo Studio built with TypeScript, React 19, and Tailwind CSS 4. The site features internationalization (i18n) support for English and Slovenian, a dark-only "ink & stencil" design built around the studio's calligraphy artwork, and uses the shadcn/ui component library.

## Development Commands

```bash
# Install dependencies
pnpm install

# Start development server (runs on http://localhost:3000)
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start

# Lint code
pnpm lint
```

## Architecture

### Internationalization (i18n)

The app uses `next-intl` for internationalization with locale-based routing:

- **Supported locales**: English (`en`) and Slovenian (`sl`)
- **Default locale**: Slovenian (`sl`), served without a prefix; English lives under `/en`
- **Locale prefix strategy**: `as-needed` (default locale has no prefix)
- **SEO**: page metadata (canonical, hreflang, Open Graph) comes from `buildMetadata` in `src/lib/seo.ts`; never hardcode which locale is unprefixed
- **Configuration files**:
  - `src/i18n/routing.ts` - routing configuration and navigation helpers
  - `src/i18n/request.ts` - request configuration for locale detection
  - `src/i18n/messages/` - JSON translation files (`en.json`, `sl.json`)
- **Next.js integration**: Configured via `next.config.ts` using `createNextIntlPlugin('./src/i18n/request.ts')`

When working with translations:
- Access messages using the `useTranslations` hook from `next-intl`
- All translation keys are stored in `src/i18n/messages/{locale}.json`
- Use the navigation helpers (`Link`, `useRouter`, `usePathname`, `redirect`) exported from `src/i18n/routing.ts` instead of Next.js built-in navigation to maintain locale context

### Route Structure

The app uses Next.js App Router with locale-based dynamic routing:
- `src/app/[locale]/` - All pages are under locale-based routes
- `src/app/[locale]/layout.tsx` - Root layout with fonts, i18n, artwork backdrop, navigation, and footer
- `src/app/[locale]/page.tsx` - Landing page with hero, styles ticker, about, and artists sections
- `src/app/[locale]/instructions/page.tsx` - Tattoo instructions page
- `src/app/[locale]/care/page.tsx` - Tattoo care information page
- `src/app/[locale]/faq/page.tsx` - FAQ page
- `src/app/[locale]/pricing/page.tsx` - Pricing and booking page
- `src/app/[locale]/artists/[slug]/page.tsx` - Artist profile pages (data in `src/lib/artists.ts`)
- `src/app/api/instagram/*`, `src/app/api/cron/instagram-sync` - Instagram portfolio sync (see `docs/seo-operations.md`)

### Component Organization

```
src/components/
├── ui/              # shadcn/ui components (Base UI React + custom styling)
├── landing/         # Landing page sections (hero, ticker, about, artist panels)
├── sections/        # Content segments shared by the text pages
├── layout/          # Site nav, footer, page title, scroll effects, locale switcher
└── faq/             # FAQ-specific components
```

### Styling

- **Framework**: Tailwind CSS 4
- **Component Library**: shadcn/ui with `base-lyra` style variant
- **Theme**: Dark only (`dark` class is fixed on `<html>`). Tokens in `globals.css`: black, bone, ash and one accent, stencil violet (`text-stencil`, `--stencil`)
- **Type**: `font-display` (Cutive) for headings, Hanken Grotesk for body
- **Layout primitives**: `.wrap`, `.split` (ink rule + title + text), `.split-title`, `.prose-ink`, `.ink-link` in `globals.css`
- **Utility**: Uses `clsx` and `tailwind-merge` via the `cn()` helper in `src/lib/utils.ts`
- **Configuration**: `components.json` defines shadcn/ui setup with path aliases
- **Global styles**: `src/app/globals.css`

### TypeScript Configuration

- Path alias `@/*` maps to `./src/*` for clean imports
- JSX pragma set to `react-jsx` (automatic JSX runtime)
- Strict mode enabled

### Key Libraries

- **Map**: `maplibre-gl` for maps (requires `NEXT_PUBLIC_MAPTILER_KEY` env var)
- **HTTP Client**: `axios` for API requests
- **Form Validation**: `zod` for schema validation
- **Icons**: `lucide-react`
- **UI Primitives**: `@base-ui/react` (Base UI)

### Motion

Motion is CSS-driven so server-rendered text never depends on JavaScript:
- `src/components/layout/scroll-effects.tsx` - one scroll listener: sets `--scroll`/`--progress` and `data-scrolled` on `<html>` (artwork drift and dimming, nav backing, progress bar) and reveals `[data-reveal]` elements
- `data-reveal` (text), `data-reveal="rule"`, `data-reveal="image"` - add to an element to reveal it on scroll; elements already on screen are left visible
- `PageTitle` (`src/components/layout/page-title.tsx`) - page `h1` with the line-mask entrance
- Keyframes and reveal states live in `src/app/globals.css`; all respect `prefers-reduced-motion`
- The artwork is at full strength only behind an element with `data-hero` (the landing hero) and dims once the page scrolls, to keep text readable

### Shared Types

Common TypeScript types are defined in `src/lib/types.ts`:
- `Artist` - Artist profile information
- `FAQSection` and `FAQSectionQA` - FAQ content structure
- `InstructionsSection` - Instructions content structure
- `CareSection` - Care information structure

### Environment Variables

Required environment variables (see `.env.example`):
- `NEXT_PUBLIC_MAPTILER_KEY` - MapTiler API key for map component

### Image Handling

- Remote images are allowed from all HTTPS sources (configured in `next.config.ts`)
- Local images are stored in `public/` (logos, decorative SVGs, artist photos)

### Code Style

- **Prettier**: Enforces semicolons, trailing commas, and single quotes (`.prettierrc`)
- **ESLint**: Uses Next.js core-web-vitals and TypeScript configs (`eslint.config.mjs`)
- **Fonts**: Cutive (display) and Hanken Grotesk (body) from `next/font/google`, both with `latin-ext`

## Working with This Codebase

- Always use the `@/` path alias for imports (e.g., `@/components/ui/button`)
- When adding new shadcn/ui components, use `pnpm dlx shadcn@latest add [component]`
- Keep translations in sync between `en.json` and `sl.json`
- Follow existing patterns for page structure: wrap pages in `PageLayout`, use `PageTitle` and `.split` sections
- Artist photos: set `focus` in `src/lib/artists.ts` so the face stays in frame when a panel crops the photo
- Maintain type safety: define types in `src/lib/types.ts` for shared data structures
