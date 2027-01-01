---
id: protocol-stats
name: Protocol stats
paths:
  - 'src/lib/**'
  - 'src/components/sections/HeroSection.tsx'
  - 'src/components/sections/LeaderboardSection.tsx'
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
- That count is linear, like the suppliers' interest in the pool. The treasury's
  part compounds there, which usually makes less than a second of counting.
- The API's unclaimed revenue is what the pool has stored for the treasury. That
  leaves out the interest since each reserve's last event, so adding all of that
  interest counts nothing twice.
- The API and the indexer must agree on the claimed revenue exactly,
  since the API reads it from that indexer and only a claim changes it.
- Between two answers of the API, the treasury's part of newly booked interest
  is an estimate from what the reserves earn now. Over eight days of real events
  in December 2026 it was off by 20 minutes of counting at worst, and mostly not
  at all. That goes for any mix of reserve factors. The exact split would take a
  search through the indexer's history with each answer. Rejecting every answer
  with a mix of factors would hide the number 22 to 60% of the time, so do not
  suggest it.
  An event between the API's two readings, or two in the same second, can also
  leave out a part or count it twice. The API's next answer corrects all of this
  within minutes. It is intended; do not ask for exact attribution.
- After a claim, the answer counts as failed until the API has read both of its
  figures anew. Before that, they could be from different sides of the claim, and
  miss it or count it twice. The API does not tell when it read them, so an event
  ten minutes after the claim has to prove it. After the last 12 weekly claims,
  that took 10 to 26 minutes, plus up to six for the API. It is intended; the
  visitor's clock cannot replace it.
- Two cases are not estimated, so the answer counts as failed until the API's
  next one. One is a reserve that has just lost its last loan, while reserves with
  another reserve factor have events too: nothing tells its share then. A reserve
  that never earned interest is no such case. The other is an event of a
  reserve that gives the treasury all of its interest, which none does today.
- When new answers fail, the count goes on from the last good one for a day.
  Then the number goes back behind its blur, until the next good answer. That
  one starts afresh, without the amount that was shown before.
- A visitor's clock can be wrong. One that runs behind misses some interest, but
  the count must still go on at once.
- That number never goes down on screen, nor after a reload in the same tab. The
  exceptions are the day without answers above, and a number over 1% ahead. Only
  unclaimed revenue can lose value, and it is far less than 1% of the total, so
  that number must have been wrong.
- It stays blurred until both the indexer and the API have sent every part of it.
- Screen readers can read it, but its changes are not announced, on purpose. It
  is a ticker, not a status message.
- `pnpm dev` counts at the live pace from a made-up total, and must never show
  the real total. Where exactly the made-up total starts does not matter.
- Requests carry no credentials.
- "Next full moon in" counts to the end of the current Tide, because a Tide ends
  around the full moon. The label is intended.
