"""Run with python tests/stream.py from the repository root."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from time import sleep
from playwright.sync_api import sync_playwright

song = Path("bgm.mp3").read_bytes()


class WeakNetwork(SimpleHTTPRequestHandler):
    def do_GET(self):
        if not self.path.startswith("/bgm.mp3"):
            return super().do_GET()
        stream = "Range" in self.headers
        self.send_response(206 if stream else 200)
        if stream:
            self.send_header("Content-Range", f"bytes 0-{len(song)-1}/{len(song)}")
        self.send_header("Content-Length", str(len(song)))
        self.send_header("Content-Type", "audio/mpeg")
        self.end_headers()
        if stream:
            self.wfile.write(song[:65536])
            sleep(30)
            return
        for i in range(0, len(song), 65536):
            self.wfile.write(song[i:i+65536])
            sleep(.16)


with ThreadingHTTPServer(("127.0.0.1", 0), WeakNetwork) as server, sync_playwright() as pw:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch()
    page = browser.new_page(user_agent="MicroMessenger", viewport={"width": 390, "height": 780},
                            is_mobile=True, has_touch=True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(f"http://127.0.0.1:{server.server_port}/", wait_until="domcontentloaded")
    js = page.evaluate
    tap = lambda: page.touchscreen.tap(200, 240)
    tap()
    page.wait_for_function("music.currentTime > .2", timeout=6000)
    js("window.ctx = audio")
    for _ in range(3):
        tap()
    page.wait_for_timeout(4500)
    print("range", js("[music.currentTime,music.readyState,music.paused,act]"), flush=True)
    assert js("music.readyState < 3 && !music.paused")
    js("music.addEventListener('seeked', () => window.resumedAt = music.currentTime, {once:true})")
    for event in ["stalled", "abort"]:
        js("event => music.dispatchEvent(new Event(event))", event)
    for _ in range(25):
        tap()
        page.wait_for_timeout(65)
    page.wait_for_timeout(4000)
    print("after taps", js("[music.currentTime,music.readyState,music.paused,act,music.src]"))
    assert js("music.currentTime > 5 && music.src.startsWith('blob:') && act===4")
    assert js("window.resumedAt > 3 && window.resumedAt < 4.5")
    js("audio.suspend()")
    tap()
    page.wait_for_function("audio.state==='running'")
    page.locator("button").nth(1).click()
    tap()
    page.wait_for_function("music.currentTime > 0.2")
    assert js("audio===ctx && audio.state==='running'") and not errors, errors
    browser.close()
    server.shutdown()
