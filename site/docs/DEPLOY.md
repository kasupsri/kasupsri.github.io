# Release candidate and GitHub Pages migration

**Status: release approved by owner on 29 Dec 2026.** The current live site remains Jekyll. Owner reviewed the design direction and asked for mobile, copy, security and a deployment plan, not immediate publication.

## Current infrastructure
- Repository: kasupsri/kasupsri.github.io (public, default branch main, Pages enabled).
- Production rollback baseline main: 0a630838f1f5f58415707268f42ee7bd3389e36f.
- Verified public HTTPS 200 at https://kasup.dev/ and www 301 redirects to the apex. Original /print.html returns 200.
- Same GitHub Pages repository, domain and DNS records; no new Cloudflare tunnel, hosting server, paid service, or public dev1 endpoint.
- The previous custom workflow builds Jekyll with broad workflow-level deployment permissions. Latest production run [52256684133](https://github.com/kasupsri/kasupsri.github.io/actions/runs/52256684133) succeeded at the rollback baseline. The public GitHub API confirms github-pages has a custom deployment branch policy allowing **main only**. Main is currently not branch-protected; recommend required CI checks and PR-only merges after the new check is registered. The Pages settings API requires authenticated repository access, so verify its actual source/domain/HTTPS checkbox at release.
- Custom workflow Pages domain is controlled by the repository's site settings, not by CNAME alone; include CNAME in the artifact for clarity without changing the site binding.
- Keep /print.html as an identical copy of /print/ so old links still work. CV is noindex, with /print/ canonical. Sitemap lists only the public portfolio home.

## Candidate hardening
- Static dist only, explicit file allowlist and public JSON validation; all private master records and tokens excluded.
- No server-side code, cookies, analytics, third-party runtime scripts, external fonts or network API calls. The unused React client bundle is removed after build.
- Content Security Policy in HTML: exact hash for each allowed inline script, no unsafe-inline or unsafe-eval in script-src; default-src, connect-src, object-src, form-action and base-uri deny; images self/data; CSS inline allowance required by icon masks and timeline style variables. Referrer policy no-referrer. Meta CSP cannot enforce frame-ancestors or HSTS; GitHub Pages does not offer arbitrary response headers. .dev uses browser-preloaded HTTPS; verify actual TLS/HTTPS and leave working DNS unchanged.
- Current portrait resized without appearance changes, re-encoded to strip EXIF, XMP, location and comments; original remains on the user's device.
- The public source repo retains existing published résumé facts/history. Owner should confirm employment dates, client names, quantified achievements, certification status and public email/profile links are accurate and shareable. No new private resume source is committed.
- Direct GitHub Actions pins resolve to official immutable SHAs. Build/PR job contents read only, persist-credentials false, GitHub-hosted runner, no pull_request_target, no deployment credentials in build, bounded timeout. Deployment job pages write + id-token write only, main-only conditional, environment github-pages.
- Weekly Dependabot PRs for Node and direct GitHub Actions. Review changes; do not auto-merge.
- No repository write, Pages configuration change, DNS modification, or production deploy has been made.

## Security gate (outstanding)
On 2026-12-29 clean npm audit reports six findings (4 moderate, 2 high, 0 critical), all in the build-time Astro → SVGO → CSS/XML parser chain. Current published Astro 7.5.4, @astrojs/react 7.1.11 and SVGO 4.1.0 are latest; fixes css-what 8.1.0 and domutils 4.1.2 require dependency ranges outside SVGO/css-select's current supported versions. The npm force-fix suggests downgrading Astro across major versions; do not do that. The site accepts no untrusted SVG or CSS and ships no vulnerable parser as a runtime service. The risk is build-time processing of untrusted inputs; use trusted assets only, read-only isolated PR builds and timeouts. Owner approved a 30-day build-only exception on 29 Dec 2026. CI executes npm audit and accepts only the exact reviewed advisory metadata and dependency graph, package versions and integrity values in security/build-advisory-exception.json, until 28 Jan 2027 06:30:14 UTC (17:30 AEDT). New or changed findings of any severity, registry/audit errors, and findings remaining after expiry block deployment. A clean audit passes after expiry. Remove the exception on compatible upstream update; never use force-fix or silently suppress the gate.

Advisories:
- [CSS structural delimiter injection](https://github.com/advisories/GHSA-4x64-245j-54h4), [parser stack exhaustion](https://github.com/advisories/GHSA-2xp8-p559-r942), [serializer exhaustion](https://github.com/advisories/GHSA-9j36-46c5-8qff).
- [domutils CPU exhaustion](https://github.com/advisories/GHSA-42h4-gpjh-8xhf), [quadratic search](https://github.com/advisories/GHSA-qx47-vpjg-465w), [text stack exhaustion](https://github.com/advisories/GHSA-f3vc-4w2g-4762), [search stack exhaustion](https://github.com/advisories/GHSA-5pwf-qwq7-cwxj), [quadratic comparisons](https://github.com/advisories/GHSA-pvqx-4ghw-x6gp), [feed resource exhaustion](https://github.com/advisories/GHSA-67qx-9g9r-35qr).

## Release checklist

1. Owner reviews the private preview, photo, public content and copy. Confirm release approval and the security gate resolution above. WebKit desktop/mobile emulation passed on the Mac; verify the actual iPhone browser if available.
2. Fetch remote main and confirm it is still the rollback baseline; review all candidate changes, including tracked file names and secret scan. Keep private master data outside this public repo.
3. Inspect GitHub Settings → Pages: source GitHub Actions, custom domain kasup.dev, enforce HTTPS. Reconfirm the verified github-pages main-only policy, with no additional sensitive secrets needed. Enable required checks/PR-only main protection only with owner approval and after the checks are registered. Do not change domain or DNS.
4. Only after owner authorises making candidate source and new portrait public, push the reviewed branch and open a PR. CI runs data validation, lockfile install, type checks, static/security tests, Chromium/Firefox/WebKit mobile and desktop browser tests, and dependency security gate. No PR deploy. Verify actual hosted CI logs.
5. Once CI passes and owner confirms release, squash-merge into main to produce a single revertible release commit. Main workflow builds and uploads only site/dist, then deploys to the same github-pages environment. Existing site remains live until GitHub Pages successfully replaces its artifact.
6. Verify the new Actions deployment URL, HTTPS and apex/www redirect, new portrait, theme, responsive navigation/experience, CV /print/ and /print.html, all public assets, CSP, canonical links, sitemap/robots, actual phone over mobile data. Check no new unexpected or third-party browser requests.
7. If a release fails before deploy, keep old site live and repair candidate. If a deployed site has a material issue, revert the single release commit on main (normal new commit, never force-push) to restore Jekyll source/workflow; run and verify rollback deployment. Keep previous main hash recorded and avoid deleting legacy files until stable. No DNS changes are required for rollback.

## References
- [Astro GitHub Pages guide](https://docs.astro.build/en/guides/deploy/github/)
- [GitHub Pages publishing source and workflow environments](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [GitHub Actions security / pinning](https://docs.github.com/en/actions/reference/security/secure-use)
- [GitHub Pages custom domain guidance](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/troubleshooting-custom-domains-and-github-pages)
