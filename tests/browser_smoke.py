"""Deterministic Chromium smoke for the generated site; no external offer requests."""
from datetime import datetime, timedelta, timezone
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
dist = ROOT / "dist"
offers = json.loads((dist / "data/offers.json").read_text(encoding="utf-8"))
assert len(offers["offers"]) >= 2, "Expected at least two sample offers"
first, second = offers["offers"][:2]
now = datetime.now(timezone.utc)
first.update(status="verified", verifiedAt=(now + timedelta(days=1)).isoformat(), priceLabel="FUTURE-PRICE")
second.update(status="verified", verifiedAt=(now - timedelta(hours=1)).isoformat(), priceLabel="FRESH-PRICE")
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(dist)))
Thread(target=server.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{server.server_port}/"

try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for width in (360, 390, 1280):
            page = browser.new_page(locale="zh-CN", viewport={"width": width, "height": 900}, reduced_motion="reduce")
            errors = []
            page.on("pageerror", lambda exc: errors.append(str(exc)))
            page.route("**/data/offers.json", lambda route: route.fulfill(json=offers))
            page.goto(url)
            cards = page.locator(".offer-card")
            expect(cards).to_have_count(len(offers["offers"]))
            future = page.locator(f'[data-offer="{first["id"]}"]')
            fresh = page.locator(f'[data-offer="{second["id"]}"]')
            expect(future.locator(".price")).to_have_text("查看活动")
            expect(fresh.locator(".price")).to_have_text("FRESH-PRICE")
            assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), f"overflow {width}"
            assert cards.first.evaluate("el => getComputedStyle(el).animationName") == "none"
            detail = future.locator("[data-detail]")
            detail.click()
            expect(page.locator("#offer-dialog")).to_be_visible()
            expect(page.locator(".dialog-price")).to_contain_text("最新价格待核对")
            page.keyboard.press("Escape")
            expect(page.locator("#offer-dialog")).not_to_be_visible()
            expect(detail).to_be_focused()
            page.locator(f'[data-provider="{first["provider"]}"]').click()
            expect(page.locator(f'[data-provider="{first["provider"]}"]')).to_have_attribute("aria-pressed", "true")
            page.locator("#sort").select_option("latest")
            page.locator("#search").fill("no-match-75d0fd7f")
            expect(page.locator("#empty-state")).to_be_visible()
            page.locator("#reset-filters").click()
            expect(cards).to_have_count(len(offers["offers"]))
            expect(page.locator("#sort")).to_have_value("recommended")
            expect(page.locator("#search")).to_be_focused()
            expect(page.locator('[data-provider="all"]')).to_have_attribute("aria-pressed", "true")
            assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), f"reset overflow {width}"
            assert not errors, errors
            print(f"PASS Chromium {width}px: freshness, dialog Escape/focus, filters/reset, reduced motion, overflow")
            page.close()
        page = browser.new_page(locale="en-US")
        page.route("**/data/offers.json", lambda route: route.abort())
        page.goto(url)
        expect(page.locator("#error-state")).to_be_visible()
        expect(page.locator("#fallback-links a")).to_have_count(2)
        expect(page.locator("#retry")).to_have_text("Try again")
        print("PASS data-fetch failure and fallback links")
        browser.close()
finally:
    server.shutdown()
    server.server_close()
