"""Check the browser-enforced production CSP and static privacy."""
import os
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

BASE = os.environ.get("PORTFOLIO_PREVIEW", "http://127.0.0.1:4321")
ORIGIN = urlsplit(BASE).netloc

with sync_playwright() as p:
    for engine in ("chromium", "firefox"):
        browser = getattr(p, engine).launch()
        page = browser.new_page(viewport={"width":390,"height":844})
        requests, errors = [], []
        page.on("request", lambda request: requests.append(request.url))
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(BASE)
        page.locator("img").evaluate("(e)=>e.decode()")
        assert page.get_by_role("switch", name="Dark mode").is_visible()
        theme = page.get_by_role("switch", name="Dark mode")
        before = theme.get_attribute("aria-checked")
        theme.click()
        assert theme.get_attribute("aria-checked") != before
        page.locator(".mobile-menu > summary").click()
        page.get_by_role("link", name="Expertise").click()
        assert page.evaluate("location.hash") == "#expertise"
        page.evaluate("""() => {
          window.__unexpectedScript = false;
          const element = document.createElement("script");
          element.textContent = "window.__unexpectedScript = true";
          document.head.appendChild(element);
        }""")
        assert not page.evaluate("window.__unexpectedScript"), "Unsigned inline script ran"
        assert all(urlsplit(url).netloc == ORIGIN for url in requests), requests
        assert not errors, errors
        page.goto(BASE + "/print.html")
        assert page.locator("h1").is_visible()
        assert page.get_by_role("button", name="Print / Save PDF").is_visible()
        assert page.locator('link[rel="canonical"]').get_attribute("href").endswith("/print/")
        assert page.locator('meta[name="robots"]').get_attribute("content") == "noindex"
        assert not page.locator("text=Completed a comprehensive program").is_visible()
        page.close()
        browser.close()
        print(f"PASS {engine}: approved hashed scripts work, unsigned script blocked, no external requests, legacy CV", flush=True)
