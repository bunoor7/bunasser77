#!/usr/bin/env python3
"""Arabic RTL Instagram carousel (1080x1350) from plan.json: PNG slides, or seamless looping MP4 slides.

usage: build.py plan.json [--out DIR] [--motion] [--seconds 6] [--fps 30]
Needs: pip install playwright && playwright install chromium ; ffmpeg for --motion.
No network and no paid service.
"""
import argparse, base64, html, json, shutil, subprocess, sys, tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
W, H = 1080, 1350
# (background, text) pairs from the approved palette
THEMES = {"navy": ("#14213D", "#F1E6D0"), "cream": ("#F1E6D0", "#14213D"), "red": ("#B8312A", "#F1E6D0")}

CSS = """
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1350px;overflow:hidden;font-family:K,sans-serif;font-weight:900}
#world{position:absolute;top:0;left:0;height:1350px;direction:ltr}
.slide{position:absolute;top:0;width:1080px;height:1350px;direction:rtl;padding:90px 80px 150px;display:flex;flex-direction:column;gap:38px}
.mid{flex:1;display:flex;flex-direction:column;justify-content:center;gap:44px}
.top{display:flex;justify-content:space-between;align-items:center;font-size:30px}
.tag{background:#F2C230;color:#14213D;padding:4px 26px 10px;transform:rotate(-1.5deg)}
h1{font-size:104px;line-height:1.45}
h1 span{display:inline-block}
.hl{background:#F2C230;color:#14213D;padding:0 22px}
.sub{font-size:42px;line-height:1.7;opacity:.92}
.card{background:#F1E6D0;color:#14213D;padding:44px;box-shadow:0 14px 0 rgba(0,0,0,.18)}
.bars{display:flex;align-items:flex-end;justify-content:space-around;height:420px}
.col{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:10px;font-size:34px}
.bar{width:130px;background:#14213D}
.bar.on{background:#B8312A}
.pts{display:flex;flex-direction:column;gap:26px;list-style:none;font-size:40px;line-height:1.6}
.pts li{border-right:14px solid #B8312A;padding-right:24px}
.src{font-size:26px;opacity:.75}
.foot{position:absolute;bottom:56px;left:80px;right:80px;display:flex;justify-content:space-between;font-size:30px}
.cream .card{background:none;box-shadow:none;padding:20px 0}
svg{position:absolute;top:0;left:0;pointer-events:none}
"""

JS = """
// every frame is a pure function of t; p in [0,1) so the loop closes exactly
window.seek = (t, L) => {
  const p = (t % L) / L, TAU = Math.PI * 2;
  document.querySelectorAll('h1').forEach(h => {
    const words = [...h.querySelectorAll('span')];     // whole words only, Arabic letters stay joined
    words.forEach((w, i) => {
      const x = (p * (words.length + 3) - i);
      const hop = x > 0 && x < 1 ? Math.sin(x * Math.PI) : 0;
      w.style.transform = `translateY(${-22 * hop}px)`;
    });
  });
  document.querySelectorAll('.tag').forEach(e => e.style.transform = `rotate(${-1.5 + 2 * Math.sin(TAU * p)}deg)`);
  document.querySelectorAll('.bar.on').forEach(e => e.style.filter = `brightness(${1 + .25 * Math.max(0, Math.sin(TAU * 2 * p))})`);
  const path = document.getElementById('ribbon'), total = +path.dataset.w;
  let d = '';
  for (let x = -40; x <= total + 40; x += 30) d += `${d ? 'L' : 'M'}${x} ${1232 + 16 * Math.sin(x / 210 - TAU * p)} `;
  path.setAttribute('d', d);
};
"""

def e(s):
    return html.escape(str(s or ""))

def slide_html(s, i, n, plan):
    bg, fg = THEMES[s.get("theme", "navy")]
    hi = set(str(s.get("highlight", "")).split())
    title = " ".join(f'<span class="{"hl" if w in hi else ""}">{e(w)}</span>' for w in str(s["title"]).split())
    body = ""
    if s.get("chart"):
        c = s["chart"]
        top = max(c["values"]) or 1
        cols = "".join(
            f'<div class="col"><b>{e(v)}</b><div class="bar{" on" if k == c.get("highlight") else ""}" '
            f'style="height:{max(2, v / top * 300):.0f}px"></div><span>{e(lab)}</span></div>'
            for k, (lab, v) in enumerate(zip(c["labels"], c["values"])))
        body += f'<div class="card"><div class="bars">{cols}</div></div>'
    if s.get("points"):
        body += '<div class="card"><ul class="pts">' + "".join(f"<li>{e(x)}</li>" for x in s["points"]) + "</ul></div>"
    return (f'<section class="slide {e(s.get("theme", "navy"))}" style="left:{i * W}px;background:{bg};color:{fg}">'
            f'<div class="top">{f"<span class=tag>{e(s["tag"])}</span>" if s.get("tag") else "<span></span>"}'
            f'<bdi dir="ltr">{i + 1} / {n}</bdi></div><div class="mid"><h1>{title}</h1>'
            f'{f"<p class=sub>{e(s["sub"])}</p>" if s.get("sub") else ""}{body}'
            f'{f"<p class=src>المصدر {e(s["source"])}</p>" if s.get("source") else ""}'
            f'</div><div class="foot"><span>{e(plan.get("brand", "حبر أبيض"))}</span><bdi dir="ltr">{e(plan.get("handle"))}</bdi></div></section>')

def page_html(plan):
    faces = ""
    for name, rng in (("latin", "U+0000-00FF"), ("arabic", "U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF,U+200C-200F")):
        data = base64.b64encode((HERE.parent / "assets" / f"cairo-{name}-900-normal.woff2").read_bytes()).decode()
        faces += f"@font-face{{font-family:K;src:url(data:font/woff2;base64,{data});unicode-range:{rng}}}"
    slides = plan["slides"]
    total = W * len(slides)
    return ('<!doctype html><html lang="ar" dir="ltr"><meta charset="utf-8"><style>'
            f"{faces}{CSS}</style>"
            f'<div id="world" style="width:{total}px">' + "".join(slide_html(s, i, len(slides), plan) for i, s in enumerate(slides))
            + f'<svg width="{total}" height="{H}"><path id="ribbon" data-w="{total}" fill="none" stroke="#F2C230" stroke-width="12"/></svg></div>'
            f"<script>{JS}</script></html>")

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("plan")
    ap.add_argument("--out")
    ap.add_argument("--motion", action="store_true")
    ap.add_argument("--seconds", type=float, default=6)
    ap.add_argument("--fps", type=int, default=30)
    a = ap.parse_args()
    plan = json.loads(Path(a.plan).read_text(encoding="utf-8-sig"))
    if not 1 <= len(plan["slides"]) <= 20:
        sys.exit("slides must be 1 to 20")
    if a.motion and not shutil.which("ffmpeg"):
        sys.exit("ffmpeg is required for --motion")
    out = Path(a.out or Path(a.plan).with_suffix("").name + "-slides")
    out.mkdir(parents=True, exist_ok=True)
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": W, "height": H})
        page.set_content(page_html(plan))
        page.evaluate("document.fonts.ready.then(() => 1)")
        for i in range(len(plan["slides"])):
            page.evaluate(f"document.getElementById('world').style.left='{-i * W}px'")
            page.evaluate(f"seek(0,{a.seconds})")
            over = page.evaluate(
                f"(() => {{const s=document.querySelectorAll('.slide')[{i}];"
                "return Math.max(...[...s.querySelector('.mid').children].map(c=>c.getBoundingClientRect().bottom))})()")
            if over > 1200:
                print(f"WARNING slide {i + 1}: content reaches {over:.0f}px (limit 1200). Shorten the text.")
            name = f"slide-{i + 1:02d}"
            page.screenshot(path=str(out / f"{name}.png"))
            if a.motion:
                with tempfile.TemporaryDirectory() as tmp:
                    for f in range(round(a.seconds * a.fps)):
                        page.evaluate(f"seek({f / a.fps},{a.seconds})")
                        page.screenshot(path=f"{tmp}/{f:05d}.jpg", type="jpeg", quality=92)
                    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(a.fps), "-i", f"{tmp}/%05d.jpg",
                                    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(out / f"{name}.mp4")], check=True)
            print(name, "done")
        browser.close()
    print(out.resolve())

if __name__ == "__main__":
    main()
