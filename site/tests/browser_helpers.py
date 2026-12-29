"""Poll a condition through browser instrumentation, not page-side eval.

Playwright's wait_for_function can require unsafe-eval under a strict CSP.
Never weaken the site's production policy just to make a test pass.
"""
import time


def wait_for_condition(page, expression, timeout=5000):
    deadline = time.monotonic() + timeout / 1000
    while time.monotonic() < deadline:
        if page.evaluate(expression):
            return
        page.wait_for_timeout(25)
    raise AssertionError(f"Condition did not become true: {expression}")
