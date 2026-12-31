# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

The public website for Neverland, a lending protocol on Monad: a Next.js 16 (App Router) and React 19 landing page, brand kit and legal pages. It has no accounts, wallet connections or secrets; lending happens in the separate app at `app.neverland.money`.

This repository is public and source-available (BUSL-1.1), not open source. Never add a secret, private endpoint or internal detail, and remember that visitors can read every `NEXT_PUBLIC_` variable. Write code, comments and copy in US English.

## Commands

Use the Node version in `.nvmrc` and pnpm 12 (`packageManager` in `package.json` pins the exact version).

```bash
pnpm dev                                 # http://localhost:3000 (Turbopack)
pnpm build                               # production build
pnpm lint                                # Biome: lint, formatting and import order
pnpm exec biome check src/lib/TvlContext.tsx   # check one file
pnpm exec tsc --noEmit                   # type check
pnpm format                              # Biome format: code, JSON and CSS
pnpm storybook                           # http://localhost:6006

pnpm exec playwright install chromium    # once, before running tests
pnpm exec vitest run                     # all tests once (`pnpm test` watches)
pnpm exec vitest run src/components/ui/Tooltip.stories.tsx -t Positions   # one test
```

CI runs lint, type check and build. It does not run tests.

## Tests

- Vitest runs two projects in headless Chromium (`vitest.config.mts`): `storybook` runs the stories through the Storybook Vitest addon, and `unit` runs `src/**/*.test.{ts,tsx}`.
- Stories get no app providers. The `HeroSection` and `LunarCircleSection` stories use the `withStats` decorator (`src/components/sections/withStats.tsx`), which supplies fixed figures.

## Architecture

**One page of anchored sections.** `src/app/page.tsx` stacks the components from `src/components/sections/`, each wrapped in `SectionTracker`, which gives it a DOM id and records a view event. `Header.tsx` scrolls to those anchors (the desktop and mobile menus share `NAV_ITEMS`), and the `about`, `features`, `explore`, `stats`, `security`, `faq`, `partners` and `contact` routes are client-side redirects to them. `#about` is set inside `InfoGridSection`, not by its wrapper. Renaming an anchor touches all of these.

**Root layout.** `layout.tsx` nests `UserbaseProvider` and `SmoothScroll`. `SmoothScroll` owns the Lenis instance (`useScrollContext`) and draws the custom scrollbar, while `globals.css` hides the native one. Scroll programmatically through Lenis.

**Protocol stats.** `src/lib/UserbaseContext.tsx` fetches two public sources in the browser: total deposits from the app API, and revenue, users and transactions from the indexer's GraphQL (`NEXT_PUBLIC_TVL_ENDPOINT` and `NEXT_PUBLIC_ENVIO_GRAPHQL_URL` override the production defaults). `pnpm dev` shows the made-up figures in `sampleStats.ts` instead, unless one of those variables is set. `TvlContext.tsx` holds only the `formatTvl` helper.

Rules for displaying a figure:

- Check it with `hasStatValue` and render it with `isLoading={loading || !hasX}`, so a missing, malformed, zero or negative value stays blurred and is never shown as a number. Pass `isLoading` explicitly: `BlurredLoadingText` defaults it to `true`, `StatsCard` to `false`.
- One failed request must not hide the figures from the other. When both fail, `loading` stays `true` on purpose.
- The deposits endpoint can answer 200 with `null` totals, and GraphQL numbers can arrive as strings.

**Neverland Wrapped 2026.** `WrappedNotice` invites home page visitors to `WRAPPED_URL` until they open or close it, once per browser. `src/lib/wrapped.ts` holds its phase, which also puts a star in the header after an answer. `Snow` draws the snow on one canvas above the page; it gathers on every element with `data-snow-ledge` (one that tilts also marks its top corners with `data-snow-corner`) and is off under reduced motion. `HeroSection` lays `mountain-snow.webp` over the mountain for the same season; it must keep the size and framing of `background.webp`. Everything stops by itself after January 7, 2027, and can then be deleted.

**Styling.** Tailwind v4: the theme is the `@theme inline` block in `src/app/globals.css`. Fonts are declared with `next/font` in `src/app/fonts.ts`, which the layout and Storybook share, and mapped to utilities in `@theme`; a new font needs both.

**Analytics.** Send events through `trackEvent` and `EventNames` in `src/utils/analytics.ts` (Vercel Analytics).

## Branches and CI

- Branch from `staging` and open the pull request into `staging`. A release is a pull request from `staging` into `main`. Urgent fixes use a `hotfix/*` branch from `main`, open their pull request into `main`, and are then merged back into `staging`. Vercel deploys only `main`, `staging` and `hotfix/**`.
- The `build` and `lint` job ids are meant to be required status checks: do not rename them or add path filters to those workflows. Actions are pinned to full commit SHAs.
- The Husky pre-commit hook runs Biome on staged files.

`README.md` has the route table and data sources; `CONTRIBUTING.md` has the maintainer flow.
