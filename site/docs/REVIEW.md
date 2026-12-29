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
