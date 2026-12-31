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
        if self.server.slow:
            sleep(6)
            self.wfile.write(song)
            return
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
    url = f"http://127.0.0.1:{server.server_port}/"
    server.slow = True
    page = browser.new_page(user_agent="MicroMessenger", has_touch=True)
    page.goto(url, wait_until="domcontentloaded")
    page.evaluate("""() => {
        window.original = music.src
        window.interruptions = []
        for (const event of ['pause','emptied','abort','error'])
            music.addEventListener(event, () => interruptions.push(event))
        document.dispatchEvent(new Event('WeixinJSBridgeReady'))
    }""")
    page.touchscreen.tap(200, 240)
    page.wait_for_timeout(5500)
    assert page.evaluate("music.src===original && !interruptions.length"), page.evaluate("[music.src, interruptions]")
    page.wait_for_function("music.currentTime>.5 && !music.paused && !music.muted", timeout=8000)
    assert page.evaluate("music.src===original && !interruptions.length && !backup")
    page.evaluate("""() => {
        window.probe=audio.createAnalyser()
        audio.createMediaStreamSource(music.captureStream()).connect(probe)
        window.samples=new Float32Array(probe.fftSize)
    }""")
    page.wait_for_function("() => {probe.getFloatTimeDomainData(samples); return samples.some(x=>Math.abs(x)>.001)}")
    print("slow start passed")
    page.close()

    server.slow = False
    for blocked in (False, True):
        page = browser.new_page(user_agent="MicroMessenger", has_touch=True)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(url, wait_until="domcontentloaded")
        js = page.evaluate
        if blocked:
            js("() => { music.play = () => Promise.reject(new DOMException('blocked','NotAllowedError')) }")
        page.touchscreen.tap(200, 240)
        js("window.ctx=audio")
        if not blocked:
            page.wait_for_function("music.currentTime>.2", timeout=6000)
        page.wait_for_function("!!backup", timeout=16000)
        assert js("music.paused && music.muted && backup.loop && audio===ctx && audio.state==='running'")
        assert js("offset===0" if blocked else "offset>1")
        js("""() => {
            window.probe=audio.createAnalyser()
            musicGain.connect(probe)
            window.samples=new Float32Array(probe.fftSize)
        }""")
        page.wait_for_function("() => {probe.getFloatTimeDomainData(samples); return samples.some(x=>Math.abs(x)>.001)}")
        js("""() => {
            window.hide=value=>{
                Object.defineProperty(document,'hidden',{value,configurable:true})
                document.dispatchEvent(new Event('visibilitychange'))
            }
            hide(true)
        }""")
        assert js("!backup && music.paused")
        js("hide(false)")
        page.wait_for_function("!!backup")
        page.locator("button").first.click()
        assert js("!backup && muted && music.paused")
        page.locator("button").first.click()
        page.wait_for_function("!!backup && music.paused && !muted")
        page.locator("button").nth(1).click()
        assert js("!backup && offset===0 && music.currentTime===0 && !act && audio===ctx")
        assert not errors, errors
        print("fallback passed, blocked =", blocked)
        page.close()
    browser.close()
    server.shutdown()
