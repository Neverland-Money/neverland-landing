---
id: protocol-stats
name: Protocol stats
paths:
  - 'src/lib/**'
  - 'src/components/sections/HeroSection.tsx'
  - 'src/components/sections/LunarCircleSection.tsx'
  - 'src/components/ui/BlurredLoadingText.tsx'
  - 'src/components/ui/StatsCard.tsx'
---

The browser reads both public sources named in the README's "How it works"
section. Either one can change without a change in this repository.

- A missing, null, malformed, zero or negative figure stays blurred. It is never
  shown as a number. Guards and formatters parse the whole string the same way.
- `loading` stays set when every source fails, so the figures keep their blur.
  This is intended; do not report it as a stuck loading state.
- One failed request must not hide figures that arrived from the other.
- The total deposits endpoint can answer 200 with null totals. A replacement
  must also return null, not a partial sum, when part of the total is missing.
- GraphQL numerics can arrive as numbers or strings. Accept both.
- Requests carry no credentials.
