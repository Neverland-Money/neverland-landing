<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/contributing-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset=".github/assets/contributing-light.svg">
    <img src=".github/assets/contributing-light.svg" alt="Contributing to Neverland Landing: an issue comes first, then a signed agreement, then a pull request" width="100%">
  </picture>
</h1>

<p>
  <a href="./README.md"><b>README</b></a> ·
  <a href="./CONTRIBUTING.md"><b>Contributing</b></a> ·
  <a href="./SUPPORT.md"><b>Support</b></a> ·
  <a href="./SECURITY.md"><b>Security</b></a> ·
  <a href="./LICENSE"><b>License</b></a>
</p>

This repository is public so that anyone can read and check the code behind [neverland.money](https://neverland.money). It is source-available, not open source, and the Neverland Foundation maintains it. The [LICENSE](./LICENSE) says what you may do with the code.

## What helps

- **Bug reports.** Open an [issue](https://github.com/Neverland-Money/neverland-landing/issues) with the page, your browser and the steps to reproduce the problem.
- **Suggestions.** Open an issue that describes the problem you want solved. Please describe it in words and do not paste code.
- **Vulnerabilities.** Report them privately, as described in [SECURITY.md](./SECURITY.md).

For anything else, see [SUPPORT.md](./SUPPORT.md).

## Pull requests

We do not accept outside pull requests by default. We close them without merging, whatever their quality, because the Foundation needs clear rights to all the code it publishes here.

If you want to contribute a change, open an issue first. If we agree to take it, we will send you a written contributor agreement. We review and merge the pull request only after you have signed it.

## For maintainers

1. Create a branch from `staging`. Urgent fixes use a `hotfix/*` branch from `main`, which is merged back into `staging` afterward.
2. Make one focused change. Use US English in code, comments and copy.
3. Run the checks that CI runs:

   ```bash
   pnpm lint
   pnpm exec tsc --noEmit
   pnpm build
   ```

4. Open a pull request into `staging`, or into `main` for a hotfix. Explain what changed and why, and add screenshots for visual changes.

Before you merge anything written by someone outside the team, confirm that their signed agreement is on file. Name the source and license of any third-party code, font or image in the pull request.

To keep out compromised releases, `pnpm-workspace.yaml` makes pnpm refuse packages published less than a day ago, also when CI installs them. For an urgent upgrade, list every package that pnpm refuses as `name@version` under `minimumReleaseAgeExclude` in that file. Remove the entries once those versions are a day old.

Protocol figures stay blurred when a value is missing, malformed or zero; never show a placeholder as a real number. Never commit a secret, a private endpoint or an internal detail, and remember that visitors can read every `NEXT_PUBLIC_` variable.
