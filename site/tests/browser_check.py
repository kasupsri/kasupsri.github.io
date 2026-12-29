"""Responsive browser smoke tests. Run against a built, loopback-only preview."""
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

BASE = os.environ.get("PORTFOLIO_PREVIEW", "http://127.0.0.1:4321")
RESULTS = Path("test-results")
EXPECTED = {"light": "rgb(245, 245, 247)", "dark": "rgb(13, 13, 15)"}
WIDTHS = (320, 360, 390, 768, 1024, 1440)

CONTRAST = """(el) => {
  const style = getComputedStyle(el);
  const read = (color) => {
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.fillStyle = color;
    ctx.fillRect(0,0,1,1);
    return Array.from(ctx.getImageData(0,0,1,1).data);
  };
  const foreground = read(style.color);
  let node = el;
  let background;
  while (node) {
    background = read(getComputedStyle(node).backgroundColor);
    if (background[3] === 255) break;
    node = node.parentElement;
  }
  const luminance = (c) => c.slice(0,3).map(x => x/255)
    .map(x => x <= .04045 ? x/12.92 : ((x+.055)/1.055)**2.4)
    .reduce((sum,val,i) => sum+val*[.2126,.7152,.0722][i],0);
  const a = luminance(foreground), b = luminance(background);
  return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
}"""

def check_contrast(page):
    for el in page.locator("a.nav-cv, a.action, .theme-switch, .role, .intro, .tag, .job li, .company, summary, .about-summary").all():
        if el.is_visible():
            ratio = el.evaluate(CONTRAST)
            assert ratio >= 4.5, (el.inner_text()[:50], ratio)

def check_page(browser, width, scheme):
    context = browser.new_context(viewport={"width": width, "height": 900}, color_scheme=scheme)
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda e: errors.append(e.text) if e.type == "error" else None)
    assert page.goto(BASE).status == 200
    page.locator("img").evaluate("(i) => i.decode()")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    background = lambda: page.locator("body").evaluate("(e) => getComputedStyle(e).backgroundColor")
    assert background() == EXPECTED[scheme], (scheme, background())
    theme = page.get_by_role("switch", name="Dark mode")
    assert theme.is_visible()
    assert theme.get_attribute("aria-checked") == str(scheme == "dark").lower()
    assert page.locator("select").count() == 0
    if width <= 740:
        menu = page.locator(".mobile-menu > summary")
        assert menu.is_visible()
        assert not page.locator(".desktop-links").is_visible()
        menu.click()
        assert page.get_by_role("link", name="Expertise").is_visible()
        if width == 390:
            page.screenshot(path=RESULTS / f"mobile-menu-{scheme}.png", animations="disabled")
        page.keyboard.press("Escape")
        assert not page.locator(".mobile-links").is_visible()
        menu.focus()
        page.keyboard.press("Enter")
        assert page.locator(".mobile-links").is_visible()
        page.get_by_role("link", name="Expertise").click()
        assert not page.locator(".mobile-links").is_visible()
        assert page.evaluate("location.hash") == "#expertise"
        page.evaluate("history.replaceState(null, '', location.pathname); window.scrollTo(0,0)")
    else:
        assert page.locator(".desktop-links").is_visible()
        cv_button = page.locator(".desktop-cv")
        assert cv_button.bounding_box()["x"] < theme.bounding_box()["x"]
        contact = page.locator(".desktop-links").get_by_role("link", name="Contact")
        contact_box = contact.bounding_box()
        assert 0 <= cv_button.bounding_box()["x"] - (contact_box["x"] + contact_box["width"]) <= 36
        assert not page.locator(".mobile-menu").is_visible()
    assert page.locator("h1").count() == 1
    assert page.locator("article").count() == 6
    for network in ("LinkedIn", "GitHub", "Instagram"):
        assert page.get_by_role("link", name=network + " profile", exact=True).count() == 1
    page.locator("body").evaluate("(e) => document.activeElement.blur()")
    page.keyboard.press("Tab")
    # Explicitly test skip from a fresh page.
    page.goto(BASE)
    page.keyboard.press("Tab")
    assert page.locator(".skip").evaluate("(e) => e === document.activeElement")
    page.keyboard.press("Tab")
    assert page.evaluate("document.activeElement !== document.body")
    check_contrast(page)
    opposite = "dark" if scheme == "light" else "light"
    theme.click()
    assert theme.get_attribute("aria-checked") == str(opposite == "dark").lower()
    check_contrast(page)
    assert background() == EXPECTED[opposite]
    check_contrast(page)
    page.reload()
    assert background() == EXPECTED[opposite]
    theme.focus()
    page.keyboard.press("Space")
    assert theme.get_attribute("aria-checked") == str(scheme == "dark").lower()
    assert background() == EXPECTED[scheme]
    check_contrast(page)
    # Capture screenshots after the theme is settled and without a hovered control.
    page.mouse.move(0,0)
    page.locator("body").evaluate("(e) => document.activeElement.blur()")
    if width in (390,1440):
        page.screenshot(path=RESULTS / f"portfolio-{width}-{scheme}.png", animations="disabled")
        if width == 1440:
            page.locator("#expertise").scroll_into_view_if_needed()
            page.screenshot(path=RESULTS / f"expertise-{scheme}.png", animations="disabled")
    for summary in page.locator("main details summary").all():
        summary.click()
        assert summary.locator(".when-open").is_visible()
        assert not summary.locator(".when-closed").is_visible()
    assert page.locator("main details[open]").count() == 7
    assert page.locator("article li:visible").count() == 31
    assert page.locator("#interests .interests-list li").count() == 3
    assert page.locator("#interests .interests-list svg").count() == 3
    assert page.locator("#contact h2").inner_text() == "Get in touch"
    certificates = page.locator("main a.cert")
    assert certificates.count() == 6
    for certificate in certificates.all():
        assert certificate.get_attribute("href").startswith("https://")
        assert certificate.locator("svg").count() == 1
        assert certificate.evaluate("(e)=>getComputedStyle(e).borderBottomWidth") == "0px"
    certificates.first.hover()
    assert certificates.first.evaluate("(e)=>getComputedStyle(e).textDecorationLine") == "none"
    assert page.locator("#contact .profile-icon-svg").count() == 3
    assert page.locator("#contact .profile-chip").count() == 3
    assert all(link.inner_text().startswith("@") for link in page.locator("#contact .profile-chip").all())
    chip_boxes = [link.bounding_box() for link in page.locator("#contact .profile-chip").all()]
    assert all(abs(box["x"] - chip_boxes[0]["x"]) < 1 for box in chip_boxes)
    assert all(abs(box["width"] - chip_boxes[0]["width"]) < 1 for box in chip_boxes)
    assert all(b["y"] >= a["y"] + a["height"] for a,b in zip(chip_boxes,chip_boxes[1:]))
    assert page.get_by_role("link", name="Send email").get_attribute("href").startswith("mailto:")
    assert page.locator(".email-address").get_attribute("href").startswith("mailto:")
    for network in ("LinkedIn", "GitHub", "Instagram"):
        link = page.locator("#contact").get_by_role("link", name=network, exact=False)
        assert link.is_visible()
        assert link.get_attribute("href").startswith("https://")
    back = page.get_by_role("link", name="Back to top")
    assert back.locator("svg").count() == 1
    assert not back.inner_text().strip()
    assert back.bounding_box()["width"] >= 44 and back.bounding_box()["height"] >= 44
    back.click()
    assert page.evaluate("window.scrollY") <= 1
    page.add_init_script("window.print = () => { window.__printCalled = true; };")
    page.goto(BASE + "/print/")
    assert background() == EXPECTED["light"]
    page.get_by_role("button", name="Print / Save PDF").click()
    assert page.evaluate("window.__printCalled === true")
    assert page.locator("article li:visible").count() == 31
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not errors, errors
    if width == 1440 and scheme == "dark":
        page.pdf(path=RESULTS / "cv.pdf", format="A4")
    context.close()
    print(f"PASS {width}px {scheme}: responsive, contrast, theme, keyboard, disclosures, CV", flush=True)

def main():
    RESULTS.mkdir(exist_ok=True)
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        for width in WIDTHS:
            for scheme in EXPECTED:
                check_page(browser, width, scheme)
        context = browser.new_context(java_script_enabled=False, color_scheme="dark", viewport={"width": 390, "height": 844})
        page = context.new_page()
        page.goto(BASE)
        assert page.locator("body").evaluate("(e) => getComputedStyle(e).backgroundColor") == EXPECTED["dark"]
        assert page.locator(".theme-switch").is_hidden()
        page.locator(".mobile-menu > summary").click()
        assert page.get_by_role("link", name="Expertise").is_visible()
        print("PASS no-JS system-theme and hamburger fallback", flush=True)
        browser.close()

if __name__ == "__main__":
    main()
