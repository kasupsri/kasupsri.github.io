"""Scroll-focus and accessibility regression checks on the private static preview."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser_helpers import wait_for_condition

BASE = os.environ.get("PORTFOLIO_PREVIEW", "http://127.0.0.1:4321")
AXE = Path("node_modules/axe-core/axe.min.js").resolve()

def scroll_to_band(locator, band=.2):
    return locator.evaluate("(e, band) => {window.scrollTo(0, e.getBoundingClientRect().top + scrollY - innerHeight * band); return e.getBoundingClientRect().top;}", band)

def audit_expanded(page):
    page.evaluate(AXE.read_text())
    result = page.evaluate("""async()=>{const r=await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});return {violations:r.violations.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)})),incomplete:r.incomplete.map(v=>({id:v.id,targets:v.nodes.map(n=>n.target)}))}}""")
    assert not result["violations"], result
    return result["incomplete"]

def check(browser, width, theme):
    context = browser.new_context(viewport={"width":width,"height":900}, color_scheme=theme)
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(BASE)
    rows = page.locator("#experience .timeline-entry")
    target = rows.nth(3)
    expected = scroll_to_band(target)
    wait_for_condition(page, "document.querySelectorAll('#experience details[open]').length >= 4", timeout=5000)
    page.wait_for_timeout(320)
    actual = target.evaluate("(e)=>e.getBoundingClientRect().top")
    assert abs(actual-expected) <= 12, ("scroll anchor",width,expected,actual)
    assert target.get_attribute("data-active") is not None
    assert page.locator("#experience details[data-instant-open]").count() == 3
    scroll_to_band(rows.first)
    page.wait_for_timeout(300)
    assert page.locator("#experience details[open]").count() >= 4

    # Fast jump directly to the expertise anchor; every passed role is accessible.
    page.goto(BASE)
    header = page.locator("#expertise h2")
    expected = scroll_to_band(header)
    wait_for_condition(page, "document.querySelectorAll('#experience details[open]').length === 6",timeout=5000)
    page.wait_for_timeout(250)
    actual = header.evaluate("(e)=>e.getBoundingClientRect().top")
    assert abs(actual-expected) <= 12, ("expertise anchor",width,expected,actual)
    assert page.locator("#expertise .skill:visible").count() == 11
    assert page.locator("#expertise details").count() == 0
    card = page.locator("#expertise .skill").first
    scroll_to_band(card,.2)
    wait_for_condition(page, "document.querySelector('#expertise .skill').hasAttribute('data-seen')")
    page.wait_for_timeout(480)
    assert card.locator(".stack-mark").first.evaluate("(e)=>getComputedStyle(e).opacity") == "1"
    incomplete = audit_expanded(page)

    # A summary reached via keyboard isn't opened or hidden under the pointer.
    page.goto(BASE)
    detail = page.locator("#experience details").first
    summary = detail.locator("summary")
    summary.evaluate("(e)=>e.focus({preventScroll: true})")
    expected = scroll_to_band(page.locator("#experience .timeline-entry").first)
    page.wait_for_timeout(220)
    assert not detail.evaluate("(e)=>e.open")
    assert summary.evaluate("(e)=>e === document.activeElement && getComputedStyle(e).clipPath === 'none'")
    summary.evaluate("(e)=>e.blur()")
    wait_for_condition(page, "document.querySelector('#experience details').open",timeout=5000)
    assert not summary.is_visible()
    page.emulate_media(reduced_motion="reduce")
    # Real behavior must change immediately even if a restored tab's media
    # event is not emitted; the next scroll also clears stale enhancement state.
    wait_for_condition(page, "getComputedStyle(document.querySelector('.timeline-progress')).display === 'none'")
    assert summary.is_visible()
    page.evaluate("window.scrollBy(0,1)")
    wait_for_condition(page, "!document.documentElement.hasAttribute('data-portfolio-motion')", timeout=5000)
    assert not page.locator(".timeline").get_attribute("data-motion")
    summary.click()
    assert not detail.evaluate("(e)=>e.open")
    assert not errors, errors

    print(f"PASS {width} {theme}: skipped roles, scroll anchor ±12px, reverse scroll, always-visible expertise, focus deferral, expanded axe, live reduced motion; manual-review items {len(incomplete)}",flush=True)
    context.close()

def main():
    with sync_playwright() as playwright:
        browser=getattr(playwright, os.environ.get("PORTFOLIO_BROWSER", "chromium")).launch()
        for width in (390,1440):
            for theme in ("light","dark"):
                check(browser,width,theme)
        browser.close()

if __name__=="__main__":
    main()
