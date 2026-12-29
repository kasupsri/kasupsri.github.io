# Prototype review and QA

## Design decisions
- Owner selected Ice / Graphite. The single CSS token table defines light/dark variants; system appearance is the default, with a persistent local Light/Dark preference. No tracking or external fonts.
- Career information uses a strict, build-validated JSON Resume export. The presentation mapping lives separately in `src/data/portfolio-layout.ts`. Hero text paraphrases the existing published experience; the full original summary and achievements remain on the page and CV.
- The static portfolio is responsive, and the CV route is deliberately light with a white monochrome print layout.
- Resized the existing portrait to 960×960, stripped image EXIF, and reduced the delivered image from approximately 2.1 MB to 100 KB. The legacy image remains unchanged.

## Independent UI/UX review
A separate read-only AI reviewer examined the four initial rendered light/dark desktop/mobile screenshots and source. Initial assessment: 7.5/10; strong identity, restrained palette, professional portrait, hierarchy and desktop composition. Findings actioned:
- Critical: low contrast on dark-mode CV buttons during theme changes. Explicit foreground/surface tokens and no color transitions; browser tests now assert >=4.5:1 on visible CTA, navigation/CV, tags, body text, summary and theme controls.
- Mobile: explicit two-row header, rather than an orphaned selector; visible native labelled theme control.
- Typography: relaxed name and large-heading tracking.
- Content: distinct hero copy; original profile summary retained; current role exposes two existing measurable achievements; remaining achievements use counted disclosure.
- Navigation: Contact now targets the actual contact block.
- Maintainability: centralized light/dark tokens; cards and social profiles use explicit mappings, not index-dependent positions; removed unused direct dependencies.

Optional further polish should follow owner feedback. No claimed independent human design review or full WCAG conformance audit. Reference criteria: [Apple typography](https://developer.apple.com/design/human-interface-guidelines/typography), [Apple appearance](https://developer.apple.com/design/human-interface-guidelines/dark-mode), [WCAG 2.2](https://www.w3.org/WAI/standards-guidelines/wcag/).

## Repeatable checks
Run in `site/`:
```sh
npm ci
npm run build
npm run check
npm test
npm run preview -- --host 127.0.0.1 --port 4321
```
In another terminal, use a dedicated Python environment with Playwright pinned to 1.66.1 and install Chromium (`python -m playwright install chromium`). Run:
```sh
python tests/browser_check.py
```
The test sweeps six widths (320, 360, 390, 768, 1024, 1440) in both system themes; it verifies no horizontal overflow, explicit theme selection/persistence, keyboard skip link, text contrast, content, expandable achievements, print route and no-JS dark fallback. Screenshots and print PDF are local ignored artifacts. Environment variable `PORTFOLIO_PREVIEW` overrides the default loopback preview address. Cross-device manual feedback remains valuable; this is Chromium smoke testing, not formal accessibility certification.

## Preview and production
Private dev1 preview on loopback only, tunnel to the owner's Mac loopback. No public exposure or production changes. Pending owner feedback; GitHub Pages deployment migration and rollback are a distinct release step.

## Iteration 2 — owner feedback
Design inspiration examined: [Emil Kowalski](https://emilkowal.ski/) (concise identity and work-first organization), [Rauno Freiberg](https://rauno.me/) and his [interaction design essay](https://rauno.me/craft/interaction-design) (familiar, fast, consistent controls), [Brittany Chiang](https://brittanychiang.com/) (professional experience and accessible career narrative). Original design, not copied layouts, branding, assets, or code.

Changes: centered desktop navigation with compact icon-only appearance control; native accessible mobile hamburger and Escape/outside dismissal; mobile links work even without JavaScript; smaller section headings and portrait, less whitespace, experience before skills; uniform neutral expertise cards; explicit contact card with mailto CTA and all existing social profiles. Both themes use the approved Ice/Graphite palette. Re-tested 17 static/data tests and 12 Chromium width/theme combinations, no-JS dark and hamburger fallbacks, actual contact links, desktop/mobile screenshots. Remains private pending owner approval.

## Minor polish — one-click theme switch
Owner approved the second visual direction and asked for minor changes only. Replaced the appearance disclosure/dropdown with a single icon switch. Initial appearance follows OS preferences; clicking toggles dark/light and saves the explicit preference locally. Accessible switch state, keyboard Space/Enter, visible focus, no-JS system appearance and mobile hamburger retained. No other layout or content changes.

### Profile link icons
Added a single reusable static SVG component for GitHub, LinkedIn and Instagram, with meaningful adjacent text (icons are decorative for assistive technology). Glyphs from Font Awesome Free 7.3.1 by Fonticons, Inc. (icons licensed CC BY 4.0: https://fontawesome.com/license/free); monochrome adaptation uses currentColor. No icon font, CDN, runtime requests or external scripts. The marks identify the respective linked profiles; no affiliation is implied.

### Dependency advisory release check
Online npm audit on 29 Dec found 6 findings (4 moderate, 2 high) through Astro 7.5.4 / SVGO 4.1.0 / css-select 6.0.0 / css-what 7.0.0 / domutils 3.2.2, concerning adversarial CSS selectors and deeply nested SVG/XML documents. Font Awesome itself is not the flagged dependency. Current Astro and SVGO versions are the latest registry releases; fixed transitive versions would require major changes. npm audit suggests a major Astro downgrade, not an automatic safe fix. This prototype processes only trusted repository assets at build time, serves static files, accepts no user uploads or server-side requests, and is not yet publicly deployed. Reassess compatible upstream remediation and CI threat model before KAS-18 release; do not apply force-fix or accept untrusted SVG/CSS.

Desktop header order: About, Experience, Expertise, Contact, CV, theme switch. Links and controls form one compact right-aligned group; mobile unchanged. Browser suite passed all 12 combinations again.

Owner follow-up: online profiles now use rounded icon + @username links, with authenticated accessible names, no underline/divider and no extra arrow. Tested mailto and three profile URLs, hover text decoration, light/dark, all 12 viewport combinations, 17 automated tests.

### Final small-detail UI/UX review
Three icon-only social links appear next to the desktop brand and beside the mobile/tablet portrait; contact @handle chips remain separate. All three are labelled for assistive tech. Owner preferred whitespace to full-width horizontal section separator lines, so removed those from the portfolio and preserved the timeline/list structure and printed CV rules.

A second independent read-only UI/UX review of six actual screenshots (desktop/mobile home, experience, expertise, contact, CV) recommended state-aware disclosure labels, clickable displayed email, explicit Print / Save PDF control and slightly relaxed tracking. Applied the first three functional fixes and a small headline tracking refinement. No new design direction or content claims.

Added pinned axe-core 4.14.1 as a development-only dependency. Run `python tests/accessibility_check.py` after building and starting the local preview to repeat automated WCAG 2.2 A/AA rule checks (desktop/mobile, both themes, open mobile menu, CV). All seven audited states had zero violations. The two open-menu states reported color-contrast manual-review items for the underlying role and heading, which the overlay intentionally covers; closed-menu contrast checks passed. Corrected the labelled social group role. This is automated testing plus visual review, not accessibility certification. The responsive checks additionally confirm actual state-dependent disclosure labels, email and profile URLs, and that the Print / Save PDF action invokes window.print.

Owner follow-up: certificate links use an external-arrow affordance with an unlined hover surface, profile links are equal-width vertical rows, interest labels have small monochrome icons, and Languages has been removed from both the current public JSON contract and rendered website/CV. The legacy production site remains unchanged until release.

Footer: icon-only Back to top button with accessible name, 44 px target, and verified actual scroll-to-top behavior on all responsive/theme variants.

## Visual-first expertise iteration
References reviewed: [Brittany Chiang](https://brittanychiang.com/) (concise capability context), [Sahil Kumar Dev](https://www.sahilkumardev.com/projects/bento-portfolio) (intentional visual hierarchy and responsive grid), [Apple motion guidance](https://developer.apple.com/design/human-interface-guidelines/motion) (subtle, purposeful motion). Original design: large monochrome marks first, two prominent core stack panels, six across-stack panels, one engineering-practice panel with three visual rows. No carousels, hidden expertise, fake proficiency labels, new claims or dependencies. Full exact keywords stay readable and CV retains the same data.

Visual pass: enlarged the .NET wordmark, balanced the six cloud marks on narrow displays, and grouped supporting practices into one editorial panel to avoid repeating eleven boxed cards.

Verification: 17 static tests; 12 full Chromium viewport/theme checks; 8 Chromium/Firefox motion checks; 24 final atlas viewport/theme/engine combinations; seven final axe states with zero violations (open-menu contrast manual-review caveat unchanged); no dependency additions. Safari/iPhone verification remains separate.

### Engineering principles refinement
Reviewed [Marc Nitzsche's guiding principles](https://www.marcnitzsche.de/portfolio/), [Vitor Sachini's delivery approach](https://www.vitorsachini.me/) and [Raghav Desai's How I Work section](https://raghavrd.github.io/portfolio/). The principle is to show how the engineer thinks and delivers, not repeat a checklist of methodologies. The existing Practices group is now a distinct How I work block: Design for change, Build with confidence, Deliver iteratively. It has three meaningful line icons, compact descriptions, exact original résumé keywords, no fake metrics or newly claimed credentials. The source JSON and CV are unchanged.

Verified 17 static tests, 24 targeted responsive/theme/browser combinations, seven axe states with zero violations, four animated deep-link checks, plus visual inspection on desktop and mobile.

## Final release review (29 Dec 2026)
- Copy: concise capability-led About; career context stays in hero and full CV, generic education paragraph removed from both public JSON and rendered pages, number formatting and labels corrected; no new career claims. Six certificate URLs returned HTTP 200; GitHub and Instagram returned 200, LinkedIn did not support HEAD (405), so its public destination was not independently verified. Existing metrics/client disclosures remain subject to owner confirmation.
- Owner supplied a newer portrait; visually verified original, resized to 960×960, 101,387 bytes, metadata stripped. Large circle on desktop matches mobile. CV contact icons accompany readable text and clickable links; actual A4 PDF checked at three pages, no empty pages, each role begins and ends within its page when possible.
- Clean npm ci build and static checks passed. CSP hash enforces only expected inline scripts; unsigned script blocked in Chromium/Firefox, no external requests, no client JS bundle, strict output allowlist, old /print.html retained. Pattern scan of tracked candidate files found no private-key/token matches or sensitive filenames (legacy icon path numbers caused non-secret private-IP pattern matches). This is not exhaustive secret-scanning certification.
- Full release responsive review covered Chromium six widths/two themes, Firefox atlas and motion, and WebKit on the Mac at 320/390/430/768/1440 in both themes, plus no-JS/reduced-motion. Actual iPhone Safari is separate from emulated WebKit. Axe reported zero violations, with the existing manual open-menu contrast caveat.
- CI/CD candidate is on local feature branch only. Official immutable Action SHAs, read-only PR/build jobs, hosted runner, main-only publish with dedicated Pages permissions, Dependabot review, 3-page print test and strict audit gate. Current six build-only dependency findings mean release remains gated; see DEPLOY.md for options, published baseline and rollback. No public deployment or DNS change.
