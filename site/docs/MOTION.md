# Motion and capability design

## Owner-approved intent
Retain the minimal Ice/Graphite portfolio. Experience starts compact and reveals each role once as it enters the reading focus. The timeline progress line and active dot follow scroll position; previously revealed content remains open. Normal animated reading has no visible show-more/show-fewer buttons. The six core expertise cards show technology marks and one evidence-grounded capability sentence, with the five additional categories revealing as the reader approaches. All existing approved skills and achievements remain in the static document; no new employment facts, skill-level claims, or metrics.

## Design research and review
- [Emil Kowalski, Good vs Great Animations](https://emilkowal.ski/ui/good-vs-great-animations): responsive, restrained transitions with meaningful feedback.
- [Rauno Freiberg, Invisible Details of Interaction Design](https://rauno.me/craft/interaction-design): interruptible interaction and avoid repetitive movement.
- [Alex Norris](https://alexmnorris.dev/) and [Aditya Keshri](https://www.adityakeshri.com/): capability-led narratives and identifiable technologies. [Magic UI Bento grid](https://magicui.design/docs/components/bento-grid) illustrates consistent feature grids. No copied layouts, assets, or code.
- [MDN intrinsic-size transitions](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/interpolate-size) and [Intersection Observer](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API).
- [W3C reduced motion technique](https://www.w3.org/WAI/WCAG22/Techniques/css/C39).

The independent design/engineering review of five actual current screenshots confirmed the visual direction and identified five refinements:
1. Fast scroll could skip roles or extra expertise; catch up passed roles instantly, without losing the visual reading anchor.
2. Reveal extra expertise near the bottom of the viewport so the following content doesn't move away from current reading focus. Preserve scroll position when inserting skipped material above the viewport.
3. Do not mark a keyboard-focused disclosure as visited before it actually opens; defer to user focus and re-evaluate when focus leaves.
4. Avoid unsupported array methods; initialize with native disclosure fallback and disable enhancement on runtime failure.
5. Fix expanded card spacing by scoping text padding to the compact CV list instead of card descriptions.

## Implementation
- Six role nodes are measured using passive scroll events batched in one animation frame and a ResizeObserver for timeline length. The thin progress accent uses transform origin at the top.
- A native details element reveals once when reached; previously passed roles reveal instantly, with a stable visible anchor. A manual toggle wins over subsequent auto reveal.
- A visually hidden manual summary becomes visible on keyboard focus. Without JavaScript or for reduced motion, native visible disclosures operate normally, with no animation. CSS directly respects motion preference even if a browser throttles a media-change event.
- Modern browsers progressively enhance details expansion to a 230ms intrinsic block-size transition. Unsupported browsers use native disclosure and a restrained fade; the content never depends on a CSS-only animation. No runtime animation framework, parallax, loops, hidden scroll-reveal text or external network calls.
- All 11 expertise categories use the same SkillCard component and neutral surfaces. Descriptive copy reflects existing public skills and work history. Small decorative authentic tech marks come from pinned Simple Icons, Devicon and Font Awesome Free; generic concepts or missing marks stay text-only. See public/THIRD-PARTY-NOTICES.txt.
- Printable CV always fully expanded and motion-free.

## Repeatable verification
Build and type-check, run the static/data tests, accessibility checks, browser viewport/theme matrix and motion stress test. From site/ against the loopback preview:
```sh
npm run build
npm run check
npm test
python tests/accessibility_check.py
python tests/browser_check.py
python tests/motion_check.py
```
The motion stress suite covers fast scrolling/anchor jumps, stable anchor positions, reverse scroll, early extra-card reveal, keyboard focus deferral, expanded-state axe checks, and live reduced-motion changes. Set PORTFOLIO_BROWSER=firefox to run the same supported tests in Firefox. No claim of formal WCAG conformance. Keep public production unchanged until owner approves deployment.

## Verified review result (29 Dec 2026)
- Independent review corrections implemented and verified against actual desktop/mobile screenshots. Expanded cards have uniform spacing; no large disclosure controls in normal animated reading.
- Build and Astro type-check (0 errors/warnings/hints); 17/17 static and data tests; 12/12 Chromium viewport/theme combinations including native fallback and reduced motion.
- Four Chromium and four Firefox motion stress scenarios passed, including fast skips, reading-anchor stability within 12px, reverse scroll, keyboard focus deferral and live reduced-motion. Expanded states: zero axe violations or manual-review results. Seven separate Chromium axe states: zero violations; only the intentionally overlaid role/title in open mobile menu requires manual contrast review. No formal compliance claim.
- Headless WebKit 27.2 was downloaded but cannot launch on dev1 until missing system libraries are installed. No sudo/system changes made. Firefox 162.0.1 was tested; Safari/iPhone manual review remains an explicit release check.
- Chromium initial load used three local resource requests before the original K-dot favicon was added; no external network requests. HTML approximately 41 KB gzip, portrait approximately 100 KB. Technology marks are local static SVGs; no JS animation package.
- Live website remains unchanged; no public push or deployment.

## Expertise atlas revision
All eleven skill groups are visible by default. The logo-only decorative marks are deduplicated per group; each exact public keyword is readable in the corresponding list. A one-time 360 ms logo entrance adds motion with no layout shift; reduced motion and no JS leave content fully visible. Timeline auto-reveal remains unchanged.
