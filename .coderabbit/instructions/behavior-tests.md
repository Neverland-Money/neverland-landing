---
id: behavior-tests
name: Behavior and invariant tests
paths:
  - 'src/**/*.test.ts'
  - 'src/**/*.test.tsx'
---

Tests record and test invariants and the code's behavior, never hard-coded values
with nothing behind them, so a failing test means something is truly wrong, not
that something drifted that would drift anyway (a test that pins yesterday's date).

For a fix or changed behavior, search existing suites before judging coverage.
Flag missing coverage only for a meaningful reachable behavior, invariant or
security path. The test should fail if that behavior regresses. Do not demand
tests of test helpers or impossible scenarios excluded by schema/types/parsing.
Concrete expected values derived from the behavior, boundary inputs and protocol
invariants are valid; do not mistake them for meaningless implementation pins.
