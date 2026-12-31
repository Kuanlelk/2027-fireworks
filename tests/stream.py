"""Exercise prefetch, slow downloads, retries and media fallback."""
from pathlib import Path

from music import run, supports_audio

song = Path("bgm.mp3").read_bytes()


def test_stream(browser, url):
    for scenario in ("slow", "retry", "fallback"):
        page = browser.new_page(has_touch=True)
        if scenario != "fallback" and not supports_audio(page):
            print("No Web Audio API, skipping fetch case", scenario)
            page.close()
            continue
        requests = []
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))

        def respond(route):
            requests.append(route.request.url)
            if scenario == "slow":
                pending.append(route)
            elif len(requests) == 1:
                route.fulfill(status=503)
            elif len(requests) == 2:
                route.fulfill(body=song[:10000])
            else:
                route.fulfill(body=song, content_type="audio/mpeg")

        pending = []
        if scenario == "fallback":
            page.add_init_script("window.AudioContext=window.webkitAudioContext=undefined")
        else:
            page.route("**/bgm.mp3*", respond)
        page.goto(url, wait_until="domcontentloaded")
        js = page.evaluate
        if scenario != "fallback":
            page.wait_for_timeout(300)
            assert requests == [url + "bgm.mp3?v=20270101c"]
        page.touchscreen.tap(200, 240)
        if scenario == "fallback":
            page.wait_for_function("music.currentTime>.1 && !music.paused && !audio && !track")
        else:
            if scenario == "slow":
                page.wait_for_timeout(5500)
                assert js("audio.state==='running' && !track && music.paused")
                pending[0].fulfill(body=song, content_type="audio/mpeg")
            page.wait_for_function("!!track && track.loop && music.paused", timeout=12000)
            assert len(requests) == (1 if scenario == "slow" else 3)
        assert not errors, errors
        page.close()
        print(scenario, "passed", flush=True)


if __name__ == "__main__":
    run(test_stream)
