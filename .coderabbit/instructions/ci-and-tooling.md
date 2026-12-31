---
id: ci-and-tooling
name: CI and tooling
paths:
  - '.github/workflows/**'
  - 'package.json'
  - 'renovate.json'
  - 'vercel.json'
---

- The `build` and `lint` job ids are the status checks that branch rules name.
  Renaming one, or adding a path filter, leaves pull requests waiting for a
  check that never reports.
- Actions are pinned to a full commit SHA with a version comment, checkouts set
  `persist-credentials: false`, and permissions stay at `contents: read` unless a
  job needs more.
- In `vercel.json` the catch-all is `**`. A single `*` does not match branch
  names that contain a slash.
- Renovate reads its configuration from `main` and targets `staging`.
