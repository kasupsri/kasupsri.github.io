"""Visual atlas: exact data coverage and responsive layout in both themes."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = os.environ.get("PORTFOLIO_PREVIEW", "http://127.0.0.1:4321")
SKILLS = json.loads(Path("src/data/resume.public.json").read_text())["skills"]
EXPECTED = {skill["name"]: skill["keywords"] for skill in SKILLS}


def check(browser, width, theme):
    page = browser.new_page(
        viewport={"width": width, "height": 900},
        color_scheme=theme, reduced_motion="reduce",
    )
    assert page.goto(BASE + "/#expertise").status == 200
    area = page.locator("#expertise")
    assert area.locator(".skill:visible").count() == len(EXPECTED)
    actual = {
        card.get_attribute("data-skill-name"): card.locator(".stack-keywords li").all_text_contents()
        for card in area.locator(".skill").all()
    }
    assert actual == EXPECTED
    principles = area.locator(".principles-card")
    assert principles.locator("h4").inner_text() == "How I work"
    assert principles.locator(".principle h5").all_text_contents() == [
        "Design for change", "Build with confidence", "Deliver iteratively",
    ]
    assert principles.locator(".principle .technology-logo").count() == 3
    assert area.locator(".stack-group-label").count() == 3
    assert area.locator(".stack-featured .skill").count() == 2
    assert area.locator(".stack-practice .skill").count() == 3
    assert area.locator("details, button").count() == 0
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert area.locator(".skill").evaluate_all("(items)=>items.every(i=>i.scrollWidth<=i.clientWidth+1)")
    assert area.locator(".technology-logo").evaluate_all(
        "(items)=>items.every(i=>i.getBoundingClientRect().width>=30)"
    )
    assert area.locator(".stack-mark").first.evaluate("(e)=>getComputedStyle(e).animationName") == "none"
    page.close()


def main():
    with sync_playwright() as playwright:
        for engine in ("chromium", "firefox"):
            browser = getattr(playwright, engine).launch()
            for width in (320, 360, 390, 768, 1024, 1440):
                for theme in ("light", "dark"):
                    check(browser, width, theme)
                print(f"PASS {engine} {width}px both themes: atlas coverage, size, overflow, reduced motion", flush=True)
            browser.close()


if __name__ == "__main__":
    main()
