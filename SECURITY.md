# Security Policy

## Supported versions

Security fixes are provided for the latest published major version of
`@raulmoracode/icons` (currently `2.x`). The legacy 1.x line is frozen at `1.0.2` and
receives only critical hotfixes, as described in [docs/RELEASING.md](docs/RELEASING.md).

## Reporting a vulnerability

Please do not report security vulnerabilities through public GitHub issues, pull
requests or discussions. Public disclosure before a fix is available puts users at risk.

The intended private channel is **GitHub private vulnerability reporting**:

1. Open the repository's **Security** tab:
   https://github.com/raulmoracode/raulmoracode-icons/security
2. Select **Report a vulnerability** (direct link:
   https://github.com/raulmoracode/raulmoracode-icons/security/advisories/new) and submit
   the report privately to the maintainer.

If the repository does not show the **Report a vulnerability** option, do not include
vulnerability details in a public issue. Open a minimal public issue that only asks the
maintainer to provide a private reporting channel, and wait for a response before sharing
any technical details.

### What to include

- Affected version or git tag, and whether the issue is in the published package or in
  the repository's build, generator or publishing workflow.
- Environment: Node.js version, React version, package manager and bundler when relevant.
- A description of the vulnerability, its impact and the conditions required to trigger
  it.
- Minimal reproduction steps or a proof of concept, if safe to share privately.
- Any mitigation you have identified.

Redact tokens, credentials, customer data and personal information before submitting.

## What happens next

- The maintainer reviews the report, may ask for clarifying details and validates the
  impact. Response and fix timelines are best effort; no fixed response time is promised.
- Once a fix is ready, it is released through the release PR and `v*` tag workflow in
  [docs/RELEASING.md](docs/RELEASING.md), so the gated `.github/workflows/publish.yml`
  workflow can build and publish the patched package with provenance.
- Disclosure is coordinated with the reporter. A GitHub security advisory may be
  published when the fix is available, and the reporter can be credited unless they
  prefer to remain anonymous.
- Please give the maintainer a reasonable opportunity to release a fix before disclosing
  the issue publicly.

## Scope

In scope:

- The `@raulmoracode/icons` source in `src/` and the files published from `dist/`.
- `scripts/generate-registry.mjs` and other build/test tooling in this repository when
  it can affect the published package.
- The CI and publish configuration in `.github/workflows/` as it relates to package
  integrity.

Out of scope:

- Vulnerabilities in React, Node.js or other dependencies and dev tooling. Report those
  to the upstream maintainers.
- General bugs, feature requests and icon artwork issues; report those through normal
  public issues.
- Social engineering or issues that require an already-compromised local environment.

## Security-related contributions

Hardening improvements that can be described without exploit details are welcome through
the normal pull request workflow and may use the `area:security` label. Do not include
vulnerability details or working exploit payloads in public issues or pull requests.
