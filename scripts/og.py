"""Render the 1200x630 link-preview images into public/og/. Needs rsvg-convert; run by hand when projects change.

    python3 scripts/og.py
"""
import json
import re
import subprocess
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "og"
MONO = "JetBrains Mono, IBM Plex Mono, DejaVu Sans Mono, monospace"
SANS = "IBM Plex Sans, Noto Sans, DejaVu Sans, sans-serif"


def figures() -> dict[str, tuple[str, str]]:
    src = (ROOT / "src" / "data" / "projects.ts").read_text()
    return {m[0]: (m[1], m[2]) for m in re.findall(r'\["([\w-]+)", \{ value: "([^"]+)", caption: "([^"]+)" \}\]', src)}


def wrap(text: str, width: int) -> list[str]:
    lines, line = [], ""
    for word in text.split():
        if len(line) + len(word) + 1 > width and line:
            lines.append(line)
            line = word
        else:
            line = f"{line} {word}".strip()
    return lines + [line]


def frame(body: str) -> str:
    grid = "".join(f'<line x1="{x}" y1="0" x2="{x}" y2="630"/>' for x in range(0, 1201, 40))
    grid += "".join(f'<line x1="0" y1="{y}" x2="1200" y2="{y}"/>' for y in range(0, 631, 40))
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="#0a0f1e"/>
<g stroke="#1c2744" stroke-width="1" opacity=".5">{grid}</g>
<g fill="none" stroke-width="2.4" transform="translate(1010 470)">
 <rect x="0" y="0" width="140" height="104" rx="9" stroke="#5fbfb0" transform="rotate(-3 70 52)"/>
 <rect x="22" y="20" width="96" height="64" rx="7" stroke="#e3a857" transform="rotate(-2 70 52)"/>
 <rect x="42" y="36" width="56" height="32" rx="5" stroke="#5fbfb0" transform="rotate(-1 70 52)"/>
</g>
<text x="80" y="92" font-family="{MONO}" font-size="22" fill="#5fbfb0">kramit1116.me</text>
{body}
<text x="80" y="566" font-family="{MONO}" font-size="20" fill="#8a95b0">Amit Kumar Verma · ML, AI and full-stack engineer</text>
</svg>'''


def render(name: str, svg: str) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    subprocess.run(["rsvg-convert", "-w", "1200", "-h", "630", "-o", str(OUT / f"{name}.png")], input=svg.encode(), check=True)


home = f'''<text x="80" y="230" font-family="{SANS}" font-size="72" font-weight="500" fill="#edeff4" letter-spacing="-2">I build AI systems end to end,</text>
<text x="80" y="318" font-family="{SANS}" font-size="72" font-weight="500" fill="#e3a857" letter-spacing="-2">and measure them.</text>
<text x="80" y="410" font-family="{MONO}" font-size="24" fill="#c3cad9">LLM inference · agents · MLOps · real-time systems</text>'''
render("home", frame(home))

figs = figures()
for f in sorted((ROOT / "src" / "data" / "projects").glob("*.json")):
    p = json.loads(f.read_text())
    value, caption = figs[p["slug"]]
    cap = "".join(f'<tspan x="80" dy="{0 if i == 0 else 36}">{escape(l)}</tspan>' for i, l in enumerate(wrap(caption, 52)))
    body = f'''<text x="80" y="210" font-family="{MONO}" font-size="58" font-weight="500" fill="#edeff4" letter-spacing="-1">{escape(p["name"])}</text>
<text x="80" y="340" font-family="{MONO}" font-size="88" fill="#e3a857">{escape(value)}</text>
<text x="80" y="400" font-family="{SANS}" font-size="28" fill="#c3cad9">{cap}</text>'''
    render(p["slug"], frame(body))
print("wrote", len(list(OUT.glob("*.png"))), "images")
