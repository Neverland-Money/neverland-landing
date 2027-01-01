<p>
  <a id="readme-top"></a>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/hero-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset=".github/assets/hero-light.svg">
    <img src=".github/assets/hero-light.svg" alt="Neverland Landing: the public website for Neverland, with the Neverland stars and a schematic landing page that scrolls through its sections" width="100%">
  </picture>
</p>

<p>
  <a href="./README.md"><img src="https://img.shields.io/badge/Neverland%20Landing-v2.0.0%20%C2%B7%20Next.js%2016%20%C2%B7%20React%2019-1C4192?style=for-the-badge&labelColor=4B1F7A" alt="Neverland Landing v2.0.0 · Next.js 16 · React 19"></a>
</p>

<p>
  <img src="https://img.shields.io/badge/Next.js-%234B1F7A.svg?style=for-the-badge&logo=nextdotjs&logoColor=white" height="22" alt="Next.js"/>
  <img src="https://img.shields.io/badge/React-%234B1F7A.svg?style=for-the-badge&logo=react&logoColor=white" height="22" alt="React"/>
  <img src="https://img.shields.io/badge/TypeScript-%234B1F7A.svg?style=for-the-badge&logo=typescript&logoColor=white" height="22" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/Tailwind_CSS-%234B1F7A.svg?style=for-the-badge&logo=tailwindcss&logoColor=white" height="22" alt="Tailwind CSS"/>
  <br>
  <img src="https://img.shields.io/badge/Storybook-%234B1F7A.svg?style=for-the-badge&logo=storybook&logoColor=white" height="22" alt="Storybook"/>
  <img src="https://img.shields.io/badge/pnpm-%234B1F7A.svg?style=for-the-badge&logo=pnpm&logoColor=white" height="22" alt="pnpm"/>
  <img src="https://img.shields.io/badge/Vercel-%234B1F7A.svg?style=for-the-badge&logo=vercel&logoColor=white" height="22" alt="Vercel"/>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-BUSL--1.1-1C4192?style=for-the-badge&labelColor=4B1F7A" height="22" alt="License: BUSL-1.1"/></a>
</p>

<p>
  <a href="#explore-the-site"><b>Site</b></a> ·
  <a href="#how-it-works"><b>How it works</b></a> ·
  <a href="#quick-start"><b>Quick start</b></a> ·
  <a href="#development"><b>Development</b></a> ·
  <a href="#documentation"><b>Docs</b></a> ·
  <a href="#license-and-notices"><b>License</b></a>
</p>

The public website for Neverland: what the protocol does, live protocol totals, the brand kit and the legal pages.

This repository contains the Next.js site served at [neverland.money](https://neverland.money). Lending, veDUST locks and wallet connections live in the [Neverland app](https://app.neverland.money). The protocol totals come from the app's public API, the Neverland API and the [Neverland indexer](https://github.com/Neverland-Money/neverland-hyperindex).

## Explore the site

| Route                                  | What it shows                                                                                                   |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `/`                                    | The landing page: hero, about, features, how it works, protocol stats, security, FAQ, profiles and leaderboard. |
| `/brand`                               | The brand kit: logos, colors, typography, usage rules and downloads.                                            |
| `/privacy-policy`, `/terms-of-service` | The legal pages.                                                                                                |

`/about`, `/features`, `/explore`, `/stats`, `/security` and `/faq` redirect to the matching landing page section. The older `/partners` and `/contact` lead to the about and leaderboard sections.

> [!TIP]
> To use the protocol, open the [Neverland app](https://app.neverland.money). To learn how it works, read the [Neverland docs](https://docs.neverland.money).

## How it works

```mermaid
flowchart LR
  app["Neverland app API<br/>total deposits"]
  index["Neverland indexer<br/>revenue, rates, users, transactions, repayments, Tides"]
  api["Neverland API<br/>unclaimed revenue"]
  subgraph landing [Landing site, in the browser]
    direction TB
    stats["Stats provider<br/>UserbaseContext"]
    pages["Next.js pages<br/>sections and brand kit"]
  end
  vercel["Vercel Analytics<br/>and Speed Insights"]
  app --> stats
  index --> stats
  api --> stats
  stats --> pages
  pages --> vercel

  classDef step fill:#12002C,stroke:#862FE2,stroke-width:2px,color:#F5F5F7
  class app,index,api,stats,pages,vercel step
  style landing fill:none,stroke:#862FE2,stroke-width:1.5px,stroke-dasharray:4 3,color:#862FE2
  linkStyle default stroke:#862FE2,stroke-width:2px
```

The browser reads three public endpoints when a page loads, without credentials:

| Data                                                          | Default source                                                            | Override                        |
| ------------------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------- |
| Total deposits                                                | `https://app.neverland.money/api/neverland/tvl`                           | `NEXT_PUBLIC_TVL_ENDPOINT`      |
| Total revenue, unique users, transactions and loan repayments | `ProtocolStats` (`id: "1"`) at `https://index.neverland.money/v1/graphql` | `NEXT_PUBLIC_ENVIO_GRAPHQL_URL` |
| What each reserve earns, for the hero's live revenue          | `Reserve` at `https://index.neverland.money/v1/graphql`                   | `NEXT_PUBLIC_ENVIO_GRAPHQL_URL` |
| The treasury's unclaimed part of that revenue                 | `https://api.neverland.money/api/protocol/snapshot`                       | `NEXT_PUBLIC_REVENUE_ENDPOINT`  |
| When the leaderboard's current Tide ends                      | `LeaderboardEpoch` at `https://index.neverland.money/v1/graphql`          | `NEXT_PUBLIC_ENVIO_GRAPHQL_URL` |

The hero's number counts up at the pace at which borrowers pay interest. In the lending pool, that pace only changes when a transaction touches a reserve. So a reserve's debt and rate at its last transaction tell what it has earned since, and the next transaction books just that. A reload shows the same total as a page that stayed open, without anything stored on a server. The page looks for new transactions every five minutes.

The "Next full moon" countdown runs to the scheduled end of the current Tide. Without a schedule it uses the next astronomical full moon.

The requests settle independently, so a failed request hides only the figures it carries. One without an answer after 30 seconds counts as failed. All sources rely on the same indexer, so a long indexer outage can hide every figure. A missing, malformed or zero figure stays blurred or hidden on the page instead of appearing as a real number.

Vercel Analytics records page views, header and button clicks, FAQ toggles and one view event for each section a visitor sees for at least two seconds, which the `SectionTracker` component sends. Speed Insights records page performance.

## Quick start

Use the Node version in [`.nvmrc`](./.nvmrc) and pnpm 12, as CI does. pnpm then runs the exact version that `packageManager` pins:

```bash
git clone https://github.com/Neverland-Money/neverland-landing.git
cd neverland-landing
npm install -g pnpm@12
pnpm install
pnpm dev
```

The development server uses Turbopack at `http://localhost:3000`. No environment variables are required. It shows made-up stats, but the hero's revenue grows at the live pace and the leaderboard's Tide schedule is live. To load live stats, copy [`.env.example`](./.env.example) to `.env` and set any override above. On Windows, use WSL.

## Development

| Command                  | Purpose                                                                            |
| ------------------------ | ---------------------------------------------------------------------------------- |
| `pnpm dev`               | Run the development server with Turbopack.                                         |
| `pnpm dev:hostname`      | Run it on `0.0.0.0`, so other devices on the network can open it.                  |
| `pnpm build`             | Create the production build.                                                       |
| `pnpm start`             | Serve the production build.                                                        |
| `pnpm lint`              | Check lint rules, formatting and import order with Biome.                          |
| `pnpm exec tsc --noEmit` | Check TypeScript, as CI does.                                                      |
| `pnpm format`            | Format code, JSON and CSS with Biome.                                              |
| `pnpm storybook`         | Open the component library at `http://localhost:6006`.                             |
| `pnpm build-storybook`   | Build the static Storybook.                                                        |
| `pnpm test`              | Run the story and unit tests in headless Chromium.                                 |
| `pnpm test:coverage`     | Run the same tests once with a coverage report.                                    |
| `pnpm clean`             | Delete `.next`, `storybook-static`, `coverage` and `node_modules`, then reinstall. |

The tests need Playwright's Chromium; install it once with `pnpm exec playwright install chromium`.

| Path                       | Contents                                                    |
| -------------------------- | ----------------------------------------------------------- |
| `src/app/`                 | App Router pages, metadata, fonts and global styles.        |
| `src/components/sections/` | Landing page sections, with the brand kit under `brand/`.   |
| `src/components/layout/`   | The site header.                                            |
| `src/components/ui/`       | Shared interface elements and effects, such as `StarrySky`. |
| `src/components/hooks/`    | Shared React hooks.                                         |
| `src/lib/`                 | Protocol stats providers and formatters.                    |
| `src/utils/`               | Analytics, section tracking, shared links and helpers.      |
| `public/`                  | Images, icons and the brand kit downloads.                  |
| `.storybook/`              | Storybook configuration.                                    |
| `.github/assets/`          | Document banners: change the dark and light file together.  |

Maintainers open pull requests into `staging`; a release is a pull request from `staging` into `main`. Urgent fixes use a `hotfix/*` branch from `main`, open their pull request into `main`, and are then merged back into `staging`. Vercel deploys only `main`, `staging` and `hotfix/*` branches. The Husky pre-commit hook runs Biome on staged files, and CI runs lint, type-checking and the production build.

## Documentation

| Guide                                                                        | Read it for                                           |
| ---------------------------------------------------------------------------- | ----------------------------------------------------- |
| [Contributing](./CONTRIBUTING.md)                                            | How to report a bug or suggest a change.              |
| [Security policy](./SECURITY.md)                                             | How to report a vulnerability privately.              |
| [Support](./SUPPORT.md)                                                      | Where to ask for help and whom to contact.            |
| [Neverland docs](https://docs.neverland.money)                               | How the protocol, DUST and veDUST work.               |
| [Brand kit](https://neverland.money/brand)                                   | Logos, colors, typography and usage rules.            |
| [Security audits](https://github.com/Neverland-Money/security-audits)        | Published audits of the protocol.                     |
| [Neverland indexer](https://github.com/Neverland-Money/neverland-hyperindex) | The GraphQL schema and the meaning of each statistic. |

Security researchers should disclose vulnerabilities to `security@neverland.money`, never in a public issue.

## License and notices

See [LICENSE](./LICENSE) for the Business Source License 1.1 terms. It is a source-available license, not an open-source one. It permits copying, modification, redistribution and non-production use. There is no Additional Use Grant, so production use needs a commercial license from the Neverland Foundation. The Change License is MIT, effective on the Change Date of December 27, 2028. Alternative licensing inquiries can be sent to `legal@neverland.money`. The license grants no rights to Neverland trademarks or logos beyond what it requires, and dependencies keep their own licenses and notices. Partner and token names and logos belong to their owners.

<p>
  <a href="https://neverland.money"><img src="https://img.shields.io/badge/Website-neverland.money-1C4192?style=for-the-badge&labelColor=4B1F7A&logo=safari&logoColor=white" height="22" alt="Website"/></a>
  <a href="https://app.neverland.money"><img src="https://img.shields.io/badge/App-app.neverland.money-1C4192?style=for-the-badge&labelColor=4B1F7A&logo=ethereum&logoColor=white" height="22" alt="App"/></a>
  <a href="https://discord.com/invite/neverland"><img src="https://img.shields.io/badge/Discord-Join%20Server-1C4192?style=for-the-badge&labelColor=4B1F7A&logo=discord&logoColor=white" height="22" alt="Discord"/></a>
  <a href="https://x.com/Neverland_Money"><img src="https://img.shields.io/badge/X-%40Neverland__Money-1C4192?style=for-the-badge&labelColor=4B1F7A&logo=x&logoColor=white" height="22" alt="X"/></a>
</p>

<p><sub><a href="#readme-top">Back to top</a></sub></p>
