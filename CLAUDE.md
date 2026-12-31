# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

The public website for Neverland, a lending protocol: a Next.js 16 (App Router) and React 19 landing page, brand kit and legal pages. It has no accounts, wallet connections or secrets; lending happens in the separate app at `app.neverland.money`.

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
- Stories get no app providers. The `HeroSection`, `FeaturesSection`, `LunarCircleSection` and `LeaderboardSection` stories use the `withStats` decorator (`src/components/sections/withStats.tsx`), which supplies fixed figures.

## Architecture

**One page of anchored sections.** `src/app/page.tsx` stacks the components from `src/components/sections/`, each wrapped in `SectionTracker`, which gives it a DOM id and records a view event. `Header.tsx` scrolls to those anchors (the desktop and mobile menus share `NAV_ITEMS`), and the `about`, `features`, `explore`, `stats`, `security` and `faq` routes are client-side redirects to them (`partners` leads to `#about`, `contact` to `#leaderboard`). `#about` is set inside `InfoGridSection`, not by its wrapper. Renaming an anchor touches all of these.

**Root layout.** `layout.tsx` wraps every page in `UserbaseProvider` and draws the scrollbar (`CustomScrollIndicator`), while `globals.css` hides the native one. Scrolling itself is the browser's own, which stays smooth while scripts are busy: do not add a library that takes it over. Scroll programmatically through `scrollPage` (`src/utils/scrollPage.ts`), which respects reduced motion. Blurs behind elements (`backdrop-blur`) and blend modes outside an `isolate` slow down every scrolled frame, so use them only where they show.

**Protocol stats.** `src/lib/UserbaseContext.tsx` fetches three public sources in the browser: total deposits from the app API; revenue, users, transactions, loan repayments and each reserve's debt and rate from the indexer's GraphQL; and the treasury's unclaimed revenue from the Neverland API (`NEXT_PUBLIC_TVL_ENDPOINT`, `NEXT_PUBLIC_ENVIO_GRAPHQL_URL` and `NEXT_PUBLIC_REVENUE_ENDPOINT` override the production defaults). `pnpm dev` shows the made-up figures in `sampleStats.ts` instead, unless one of those variables is set. `TvlContext.tsx` holds only the `formatTvl` helper.

**Live revenue.** `src/lib/liveRevenue.ts` adds what each reserve has earned since its last event, at its debt and rate from that event, to the revenue booked so far. Rates only change at events, so a reload shows the same total as a page that stayed open. An average over time would not. `RevenueCard` counts up by writing to the DOM, never through React state, and keeps its number in `sessionStorage`, so that lower prices or rates slow it down but never turn it back. In `pnpm dev` the total is made up, but grows by what the protocol really earns.

Rules for displaying a figure:

- Check it with `hasStatValue` and render it with `isLoading={loading || !hasX}`, so a missing, malformed, zero or negative value stays blurred and is never shown as a number. Pass `isLoading` explicitly: `BlurredLoadingText` defaults it to `true`.
- One failed request must not hide the figures from the others. Send requests through `fetchJson` (`src/utils/fetchJson.ts`), so that one that hangs fails too. When deposits and the indexer both fail, `loading` stays `true` on purpose.
- The deposits endpoint can answer 200 with `null` totals, and GraphQL numbers can arrive as strings.

**Neverland Wrapped 2026.** `WrappedNotice` invites home page visitors to `WRAPPED_URL` until they open or close it, once per browser. `src/lib/wrapped.ts` holds its phase, which also puts a star in the header after an answer. `WinterToggle` in the header turns the snow off and on, the hero's snow and ice included, and `src/lib/winter.ts` remembers that per browser. `Snow` draws the snow on two canvases: one scrolls with the page, so its piles never trail behind their elements, and one covers the screen for the falling flakes and the piles on fixed elements. Snow gathers on every element with `data-snow-ledge` (one that tilts also marks its top corners with `data-snow-corner`), falls off when the attribute goes away or when the button or link that carries it is pressed, and is off under reduced motion. `HeroSection` lays `mountain-snow.webp` over the mountain for the same season; it must keep the size and framing of `background.webp`. `Ice` floats on its sea, cut from the sprite `ice.webp`: it bobs in CSS and drifts when the pointer pushes it. `aurora.webp` sways behind the stars as faint northern lights. Everything stops by itself after January 7, 2027, and can then be deleted.

**Moving water and pixie dust.** `Sea` redraws the sea of the hero's picture in WebGL: its waves roll by themselves and mirror the sky, and the pointer stirs them (`src/lib/ripples.ts` simulates that). It must line up with `background.webp`, which stays in sight under reduced motion and without a graphics card. `PixieDust`, in the root layout, trails the mouse as in the app. `NeverlandStars` are the logo's two stars, which light up when the mouse comes near; `StarrySky` keeps its own stars away from them. Keep such effects light: they rest when nothing moves or shows, and take no memory before they are needed.

**Next full moon.** The leaderboard countdown runs to the end of the current Tide, which `UserbaseContext` reads from the indexer every hour, in `pnpm dev` too (`src/lib/tides.ts`). When a refresh fails, it keeps the Tides it knows. Without one that is still to end, it counts to the next date in `src/lib/fullMoon.ts`, which lists full moons through December 2027 and estimates later ones. Add the next year's dates before then.

**Styling.** Tailwind v4: the theme is the `@theme inline` block in `src/app/globals.css`. Fonts are declared with `next/font` in `src/app/fonts.ts`, which the layout and Storybook share, and mapped to utilities in `@theme`; a new font needs both.

**Analytics.** Send events through `trackEvent` and `EventNames` in `src/utils/analytics.ts` (Vercel Analytics).

## Branches and CI

- Branch from `staging` and open the pull request into `staging`. A release is a pull request from `staging` into `main`. Urgent fixes use a `hotfix/*` branch from `main`, open their pull request into `main`, and are then merged back into `staging`. Vercel deploys only `main`, `staging` and `hotfix/**`.
- The `build` and `lint` job ids are meant to be required status checks: do not rename them or add path filters to those workflows. Actions are pinned to full commit SHAs.
- The Husky pre-commit hook runs Biome on staged files.

`README.md` has the route table and data sources; `CONTRIBUTING.md` has the maintainer flow.
