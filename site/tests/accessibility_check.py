"""Automated axe-core checks against the local static preview; not a full accessibility audit."""
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

BASE = os.environ.get("PORTFOLIO_PREVIEW", "http://127.0.0.1:4321")
AXE = Path("node_modules/axe-core/axe.min.js").resolve()

def audit(page, label):
    page.add_script_tag(path=str(AXE))
    result = page.evaluate("""async () => {
      const r = await axe.run({runOnly: {type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']}});
      return {
        violations: r.violations.map(v => ({id:v.id, impact:v.impact, targets:v.nodes.map(n=>n.target)})),
        incomplete: r.incomplete.map(v => ({id:v.id, targets:v.nodes.map(n=>n.target)})),
        passes: r.passes.length
      };
    }""")
    print(label, result, flush=True)
    assert not result["violations"], result["violations"]

def main():
    with sync_playwright() as playwright:
        browser = getattr(playwright, os.environ.get("PORTFOLIO_BROWSER", "chromium")).launch()
        for width in (390, 1440):
            for theme in ("light", "dark"):
                page = browser.new_page(viewport={"width": width, "height": 900}, color_scheme=theme)
                page.goto(BASE)
                audit(page, f"{width}px {theme} portfolio")
                if width == 390:
                    page.locator(".mobile-menu > summary").click()
                    audit(page, f"{width}px {theme} open menu")
                page.close()
        page = browser.new_page(viewport={"width": 390, "height": 900}, color_scheme="dark")
        page.goto(BASE + "/print/")
        audit(page, "390px CV")
        browser.close()

if __name__ == "__main__":
    main()
