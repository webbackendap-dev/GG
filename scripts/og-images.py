"""
Renders the 1200x630 share images (Open Graph / Twitter) for every page from
the real brand assets into public/og/<name>.jpg. Each page's metadata
(src/lib/og.ts) points at these files, so they're served as static assets and
stay out of the Cloudflare Worker bundle.

    python scripts/og-images.py

Needs Python Playwright with Chromium, and internet for the Google Fonts.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
MARK = (ROOT / "public/brand/logomark.svg").read_text(encoding="utf-8")
TYPE = (ROOT / "public/brand/logotype.svg").read_text(encoding="utf-8")

PAGES = [
    ("", "Content that converts.", "Sharia-compliant", "Video editing, reels and thumbnails for Muslim brands and creators."),
    ("services", "Great Muslim brands are not born. They're built here.", "", "Editing, packaging and strategy, within Islamic guidelines."),
    ("about", "Why Alayah exists", "", "A production house built on the right foundation."),
    ("resources", "Halal Beats", "Free packs", "Instrument-free audio for reels, reminders and documentaries."),
    ("contact", "Let's talk about your channel", "", "Book a strategy call with Alayah Production."),
]

HTML = """<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600&family=Inter:wght@400;500&display=block" rel="stylesheet">
<style>
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#161616;color:#fff8f3;font-family:Inter,sans-serif;position:relative;overflow:hidden}
.glow{position:absolute;inset:0;background:radial-gradient(60% 75% at 82% 30%,rgba(197,140,61,.30),transparent 70%),radial-gradient(40% 50% at 0% 100%,rgba(150,78,27,.25),transparent 70%)}
.water{position:absolute;right:-30px;top:-60px;height:760px;color:rgba(219,170,51,.10)}
.water svg{height:100%;width:auto}
.lock{position:absolute;left:80px;top:72px;display:flex;align-items:center;gap:18px;color:#dbaa33}
.lock .m svg{height:76px;width:auto}
.lock .t{color:#fff8f3}.lock .t svg{width:190px;height:auto}
.copy{position:absolute;left:80px;right:300px;top:228px}
.kicker{font-family:Cinzel,serif;font-size:30px;letter-spacing:.04em;background:linear-gradient(135deg,#dbaa33,#c58c3d 50%,#964e1b);-webkit-background-clip:text;color:transparent;margin-bottom:14px}
h1{font-family:Cinzel,serif;font-weight:400;font-size:66px;line-height:1.08;letter-spacing:.01em}
p{margin-top:26px;font-size:26px;color:#b9b1a6;max-width:760px;line-height:1.4}
.bar{position:absolute;left:0;right:0;bottom:0;height:12px;background:linear-gradient(90deg,#dbaa33,#c58c3d 50%,#964e1b)}
.url{position:absolute;right:80px;bottom:44px;font-size:22px;color:#b9b1a6;letter-spacing:.02em}
</style></head><body>
<div class="glow"></div><div class="water">%MARK%</div>
<div class="lock"><span class="m">%MARK%</span><span class="t">%TYPE%</span></div>
<div class="copy">%KICKER%<h1>%TITLE%</h1><p>%SUB%</p></div>
<div class="url">alayahproductions.com</div><div class="bar"></div>
</body></html>"""


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1200, "height": 630})
        for route, title, kicker, sub in PAGES:
            html = (
                HTML.replace("%MARK%", MARK)
                .replace("%TYPE%", TYPE)
                .replace("%TITLE%", title)
                .replace("%KICKER%", f'<div class="kicker">{kicker}</div>' if kicker else "")
                .replace("%SUB%", sub)
            )
            page.set_content(html, wait_until="networkidle")
            page.evaluate("document.fonts.ready")
            out = ROOT / "public/og" / f"{route or 'home'}.jpg"
            out.parent.mkdir(exist_ok=True)
            page.screenshot(path=str(out), type="jpeg", quality=86)
            print("wrote", out, out.stat().st_size // 1024, "KB")
        browser.close()


if __name__ == "__main__":
    main()
