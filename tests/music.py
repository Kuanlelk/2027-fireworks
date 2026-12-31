"""Run from repository root with Python Playwright and Chromium installed."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread

from playwright.sync_api import sync_playwright


def test_music(ua=None):
    with ThreadingHTTPServer(("127.0.0.1", 0), SimpleHTTPRequestHandler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch()
        page = browser.new_page(user_agent=ua, viewport={"width": 390, "height": 780}, has_touch=True)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        js = page.evaluate
        js("""() => {
          window.pauses = 0
          music.onpause = () => pauses++
          music.onerror = () => pauses++
        }""")
        page.touchscreen.tap(200, 240)
        if ua:
            js("document.dispatchEvent(new Event('WeixinJSBridgeReady'))")
        page.wait_for_function("music.currentTime > 0.2")
        last = 0
        for i in range(16):
            if i < 4:
                page.touchscreen.tap(200, 240)
            if i == 5:
                page.mouse.move(180, 250)
                page.mouse.down()
            if i == 7:
                page.mouse.up()
            page.wait_for_timeout(1000)
            t = js("music.currentTime")
            assert t > last and js("!music.paused && !music.muted && music.volume > 0 && !pauses")
            last = t
        print("continuous seconds", last, "scene", js("act"), "errors", errors, flush=True)
        assert last > 15 and js("act === 4") and not errors
        js("music.pause()")
        page.wait_for_timeout(1800)
        assert js("!music.paused && music.currentTime") > last, "foreground interruption did not recover"
        button = page.locator("button").first
        button.click()
        js("window.dispatchEvent(new Event('pageshow'))")
        page.wait_for_timeout(1600)
        assert js("music.paused && music.muted")
        button.click()
        page.wait_for_function("!music.paused && !music.muted")
        js("music.playbackRate = 8")
        page.wait_for_function("music.currentTime > music.duration - 5", timeout=45000)
        page.wait_for_function("music.currentTime < 3 && !music.paused", timeout=5000)
        js("music.playbackRate = 1")
        print("looped at", js("music.currentTime"), "duration", js("music.duration"))
        page.locator("button").nth(1).click()
        assert js("music.paused && act === 0")
        page.touchscreen.tap(200, 240)
        page.wait_for_function("!music.paused && music.currentTime > 0.2")
        assert not errors, errors
        browser.close()
        server.shutdown()


if __name__ == "__main__":
    test_music()
    test_music("MicroMessenger")
