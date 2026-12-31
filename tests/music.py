"""Run from the repository root with Python Playwright."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright


def run(test):
    with ThreadingHTTPServer(("127.0.0.1", 0), SimpleHTTPRequestHandler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        for engine in (pw.chromium, pw.webkit):
            if engine.name == "webkit" and not Path(engine.executable_path).exists():
                print("Skipping missing", engine.name)
                continue
            browser = engine.launch()
            test(browser, f"http://127.0.0.1:{server.server_port}/")
            browser.close()
            print(engine.name, "passed", flush=True)
        server.shutdown()


def supports_audio(page):
    return page.evaluate("!!(window.AudioContext||window.webkitAudioContext)?.prototype.decodeAudioData")


def test_music(browser, url):
    page = browser.new_page(user_agent="MicroMessenger", viewport={"width": 390, "height": 780}, has_touch=True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    if not supports_audio(page):
        print("No Web Audio API, testing native media controls", flush=True)
        page.goto(url)
        page.touchscreen.tap(200, 240)
        page.wait_for_function("music.currentTime>.2 && music.loop && !track")
        page.locator("button").first.click()
        assert page.evaluate("music.paused")
        page.locator("button").first.click()
        page.wait_for_function("!music.paused")
        page.locator("button").nth(1).click()
        assert page.evaluate("music.paused && music.currentTime===0 && !act")
        assert not errors, errors
        return
    page.add_init_script("""
      window.count=0
      window.resumes=[]
      const AC=window.AudioContext||window.webkitAudioContext
      window.AudioContext=class extends AC {
        constructor(){super(); count++}
        resume(){resumes.push(window.event?.type); return super.resume()}
      }
      HTMLMediaElement.prototype.play=()=>{throw Error('unexpected media playback')}
    """)
    page.goto(url)
    js = page.evaluate
    wait = page.wait_for_function
    wait("!!bytes")
    assert js("!count && !decoded")
    page.touchscreen.tap(200, 240)
    wait("!!track && audio.state==='running'")
    js("""() => {
      window.firstTrack=track
      window.meter=audio.createAnalyser()
      musicGain.connect(meter)
      window.audible=()=>{
        const samples=new Float32Array(meter.fftSize)
        meter.getFloatTimeDomainData(samples)
        return samples.some(x=>Math.abs(x)>.001)
      }
      document.dispatchEvent(new Event('WeixinJSBridgeReady'))
    }""")
    wait("audible()")
    assert js("['pointerdown','touchend','click'].every(e=>resumes.includes(e))"), js("resumes")
    for _ in range(4):
        page.touchscreen.tap(200, 240)
    page.mouse.move(180, 250)
    page.mouse.down()
    page.wait_for_timeout(1800)
    page.mouse.up()
    wait("audio.currentTime-startedAt>15")
    assert js("act===4 && track===firstTrack && track.loop && music.paused && audible()")
    button = page.locator("button").first
    button.click()
    js("window.dispatchEvent(new Event('pageshow'))")
    wait("muted && !track && !audible() && master.gain.value<.001")
    position = js("offset")
    assert position > 15
    button.click()
    wait("!!track && audible() && master.gain.value>.1")
    assert js("offset") == position
    js("""window.hide=value=>{
      Object.defineProperty(document,'hidden',{configurable:true,value})
      document.dispatchEvent(new Event('visibilitychange'))
    }""")
    js("hide(true)")
    wait("!track && audio.state==='suspended'")
    paused = js("offset")
    page.wait_for_timeout(300)
    js("hide(false)")
    wait("!!track && audio.state==='running' && audible()")
    assert js("offset") == paused > position
    js("pauseMusic(); offset=decoded.duration-.5; startMusic(); window.loopTrack=track")
    wait("audio.currentTime-startedAt>1 && audible()")
    assert js("track===loopTrack && track.loop && decoded.duration>158")
    page.locator("button").nth(1).click()
    assert js("!track && !act && offset===0")
    page.touchscreen.tap(200, 240)
    wait("!!track && audible()")
    assert js("count===1 && offset===0 && track.context===master.context && music.paused")
    assert not errors, errors


if __name__ == "__main__":
    run(test_music)
