<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/security-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset=".github/assets/security-light.svg">
    <img src=".github/assets/security-light.svg" alt="Neverland Landing security policy: a vulnerability goes to the team by private email, never into a public issue or on Discord" width="100%">
  </picture>
</h1>

<p>
  <a href="./README.md"><b>README</b></a> ·
  <a href="./CONTRIBUTING.md"><b>Contributing</b></a> ·
  <a href="./SUPPORT.md"><b>Support</b></a> ·
  <a href="./SECURITY.md"><b>Security</b></a> ·
  <a href="./LICENSE"><b>License</b></a>
</p>

## Report a vulnerability

Email `security@neverland.money`. Do not open a public issue, pull request or Discord message about a vulnerability.

Include what you can of the following:

- The affected page, file or dependency, and the commit or date you tested.
- The steps to reproduce it, or a minimal proof of concept.
- What an attacker could do with it.
- How you would like to be credited, if at all.

Please give us a reasonable chance to fix the problem before you publish it. Never send private keys, seed phrases or other people's data. We will never ask for them.

## Scope

This policy covers the code in this repository and the website it builds, [neverland.money](https://neverland.money). Only the version deployed from `main` is supported, and fixes are not backported.

Examples of what we want to hear about:

- Script injection, or content that an attacker can change.
- A link or redirect that can be made to send visitors to a malicious site.
- A secret or internal detail exposed in this repository or in the built site.
- A vulnerable dependency, with a way to reach it through this site.
- A workflow in this repository that untrusted code can abuse.

Vulnerabilities in the Neverland app, smart contracts, API or indexer go to the same address. Name the affected component in the subject line. Published audits are in [security-audits](https://github.com/Neverland-Money/security-audits).

Broken layouts, wrong copy and other bugs without a security impact belong in [issues](https://github.com/Neverland-Money/neverland-landing/issues).

## Testing rules

- Test on a local copy where you can. The [README](./README.md#quick-start) explains how to run one.
- Do not degrade the live site or the public endpoints it reads. That rules out load testing and denial of service.
- Do not use phishing or social engineering, and do not access data that is not yours.

This repository has no bug bounty program, so do not expect a payment for a report.
