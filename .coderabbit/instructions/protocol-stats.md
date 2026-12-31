---
id: protocol-stats
name: Protocol stats
paths:
  - 'src/lib/**'
  - 'src/components/sections/HeroSection.tsx'
  - 'src/components/sections/LunarCircleSection.tsx'
  - 'src/components/ui/BlurredLoadingText.tsx'
  - 'src/components/ui/RevenueCard.tsx'
---

The browser reads the public sources named in the README's "How it works"
section. Any of them can change without a change in this repository.

- A missing, null, malformed, zero or negative figure stays blurred. It is never
  shown as a number. Guards and formatters parse the whole string the same way.
- `loading` stays set when both the deposits and the indexer fail, so the figures
  keep their blur. This is intended; do not report it as a stuck loading state.
- One failed request must not hide figures that arrived from the others.
- The total deposits endpoint can answer 200 with null totals. A replacement
  must also return null, not a partial sum, when part of the total is missing.
- GraphQL numerics can arrive as numbers or strings. Accept both.
- The hero's revenue is what has been booked, plus what each reserve has earned
  since its last event at its debt and rate from that event. An average rate is
  wrong there: a reload would then show another total than an open page.
- That number never goes down on screen, nor after a reload in the same tab. It
  stays blurred until both the indexer and the API have sent every part of it.
- `pnpm dev` counts at the live pace from a made-up total, and must never show
  the real total.
- Requests carry no credentials.
