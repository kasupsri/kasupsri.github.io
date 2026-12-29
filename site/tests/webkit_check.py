"""Release WebKit smoke test with representative mobile/tablet/desktop widths."""
import os
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
from browser_helpers import wait_for_condition

BASE = os.environ.get("PORTFOLIO_PREVIEW", "http://127.0.0.1:4321")
ORIGIN = urlsplit(BASE).netloc

with sync_playwright() as p:
    browser = p.webkit.launch()
    for width, height in ((320, 740), (390, 844), (430, 932), (768, 1024), (1440, 900)):
        for theme in ("light", "dark"):
            context = browser.new_context(
                viewport={"width": width, "height": height},
                is_mobile=width <= 740, has_touch=width <= 768, color_scheme=theme,
            )
            page = context.new_page()
            errors, requests = [], []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.on("console", lambda e: errors.append(e.text) if e.type == "error" else None)
            page.on("request", lambda r: requests.append(r.url))
            assert page.goto(BASE).status == 200
            page.locator(".hero img").evaluate("(e) => e.decode()")
            assert page.locator(".hero img").evaluate("(e) => getComputedStyle(e).borderRadius") == "50%"
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
            assert page.locator("#expertise .skill:visible").count() == 11
            switch = page.get_by_role("switch", name="Dark mode")
            assert switch.is_visible()
            assert switch.get_attribute("aria-checked") == str(theme == "dark").lower()
            switch.click()
            assert switch.get_attribute("aria-checked") == str(theme != "dark").lower()
            switch.click()
            if width <= 740:
                menu = page.locator(".mobile-menu summary")
                assert menu.is_visible()
                menu.click()
                page.get_by_role("link", name="Expertise", exact=True).click()
                assert not page.locator(".mobile-links").is_visible()
            else:
                page.locator(".desktop-links").get_by_role("link", name="Expertise").click()
            wait_for_condition(page, "document.querySelectorAll('#experience details[open]').length === 6")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
            page.goto(BASE + "/print.html")
            assert page.get_by_role("button", name="Print / Save PDF").is_visible()
            assert page.locator(".cv-contacts a:visible").count() == 4
            assert page.locator(".cv-contacts a svg:visible").count() == 4
            assert page.locator("#experience article li:visible").count() == 31
            assert "Completed a comprehensive program" not in page.locator(".learning").inner_text()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
            assert not errors, errors
            assert all(urlsplit(url).netloc == ORIGIN for url in requests), requests
            context.close()
            print(f"PASS WebKit {width}px {theme}: responsive, portrait, theme, navigation, timeline, CV, static privacy", flush=True)
    browser.close()
