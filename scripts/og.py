"""Render the 1200x630 link-preview images into public/og/. Needs rsvg-convert; run by hand when work.json changes.

    python3 scripts/og.py
"""
import json
import base64
import subprocess
from concurrent.futures import ThreadPoolExecutor
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "og"
SANS = "Geist, Google Sans Flex, Inter, Noto Sans, sans-serif"
COLOURS = {"play": "#f6b91a", "apps": "#ff6b3d", "ai": "#3b6cf6", "hood": "#13a374"}


def wrap(text: str, width: int) -> list[str]:
    lines, line = [], ""
    for word in text.split():
        if len(line) + len(word) + 1 > width and line:
            lines.append(line)
            line = word
        else:
            line = f"{line} {word}".strip()
    return lines + [line]


def balance(text: str, width: int) -> list[str]:
    """Wrap, then narrow while the line count holds, so no word is left alone on the last line."""
    lines = wrap(text, width)
    while width > 8 and len(wrap(text, width - 1)) == len(lines):
        width -= 1
    return wrap(text, width)


def picture(webp: Path, x: int, y: int, w: int, h: int) -> str:
    """A picture from public/ (see pictures.sh), as part of the drawing."""
    png = subprocess.run(["magick", str(webp), "png:-"], capture_output=True, check=True).stdout
    return f'<image x="{x}" y="{y}" width="{w}" height="{h}" href="data:image/png;base64,{base64.b64encode(png).decode()}"/>'


def art(name: str, on: str | None) -> str:
    if not on:
        return picture(ROOT / "public" / "shelf-light.webp", 500, 20, 700, 579)
    tile = f'<rect x="740" y="110" width="410" height="410" rx="44" fill="{COLOURS[on]}" fill-opacity=".2"/>'
    return tile + picture(ROOT / "public" / "toys" / f"{name}.webp", 780, 150, 330, 330)


def render(name: str, title: list[str], sub: str, on: str | None = None) -> None:
    size = 78 if len(title) < 4 else 66
    top = 315 - (len(title) * size * 1.08) / 2 + size * 0.8
    text = "".join(f'<tspan x="80" y="{top + i * size * 1.08:.0f}">{escape(line)}</tspan>' for i, line in enumerate(title))
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
<rect width="1200" height="630" fill="#edede9"/>{art(name, on)}
<text font-family="{SANS}" font-size="{size}" font-weight="600" fill="#171717" letter-spacing="-3">{text}</text>
<text x="80" y="92" font-family="{SANS}" font-size="26" font-weight="600" fill="#171717">{escape(sub)}</text>
<text x="80" y="560" font-family="{SANS}" font-size="26" fill="#5a5a54">kramit1116.me</text></svg>"""
    subprocess.run(["rsvg-convert", "-o", str(OUT / f"{name}.png")], input=svg.encode(), check=True)


OUT.mkdir(parents=True, exist_ok=True)
pages = {p.stem for p in (ROOT / "src" / "data" / "projects").glob("*.json")}
jobs = [("home", ["Hi, I'm Amit.", "I build software."], "Amit Kumar Verma", None)]
jobs += [(w["id"], balance(w["hook"], 19), w["name"], w["area"]) for w in json.loads((ROOT / "src/data/work.json").read_text()) if w["id"] in pages]
with ThreadPoolExecutor() as pool:
    list(pool.map(lambda j: render(*j), jobs))
print("wrote", len(jobs), "images")
