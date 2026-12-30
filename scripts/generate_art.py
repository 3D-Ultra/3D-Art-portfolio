"""Generate the cinematic placeholder SVG art plates used by the portfolio.

These are intentional, art-directed concept placeholders (not final Blender renders).
Replace the files in public/images/ with your own rendered images using the same
filenames, or point src/data/site.ts and src/data/projects.ts to new paths.

Run: python scripts/generate_art.py
"""

from __future__ import annotations

import math
import random
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "public" / "images"
OUT.mkdir(parents=True, exist_ok=True)

AMBER = "#FF6B35"
AMBER_SOFT = "#FF9A5A"
EMBER = "#FF4D1C"
BG = "#090909"


def defs(seed: int, extra: str = "") -> str:
    return f"""
  <defs>
    <radialGradient id="ambient" cx="50%" cy="45%" r="70%">
      <stop offset="0%" stop-color="#2A1710" stop-opacity="0.95"/>
      <stop offset="45%" stop-color="#13100F" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#080808" stop-opacity="1"/>
    </radialGradient>
    <radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="{AMBER_SOFT}" stop-opacity="0.95"/>
      <stop offset="22%" stop-color="{AMBER}" stop-opacity="0.6"/>
      <stop offset="60%" stop-color="{EMBER}" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="{EMBER}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="shaft" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="{AMBER_SOFT}" stop-opacity="0.42"/>
      <stop offset="55%" stop-color="{AMBER}" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="{AMBER}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="mono" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#070707"/>
      <stop offset="55%" stop-color="#1B1817"/>
      <stop offset="88%" stop-color="#33241D"/>
      <stop offset="100%" stop-color="{AMBER}" stop-opacity="0.85"/>
    </linearGradient>
    <linearGradient id="monoDark" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#050505"/>
      <stop offset="70%" stop-color="#161413"/>
      <stop offset="100%" stop-color="#2B1F19"/>
    </linearGradient>
    <linearGradient id="floor" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#1E1511"/>
      <stop offset="30%" stop-color="#100E0D"/>
      <stop offset="100%" stop-color="#060606"/>
    </linearGradient>
    <linearGradient id="rim" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="{AMBER_SOFT}" stop-opacity="0"/>
      <stop offset="55%" stop-color="{AMBER}" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="{AMBER_SOFT}" stop-opacity="0.1"/>
    </linearGradient>
    <linearGradient id="metal" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#090909"/>
      <stop offset="35%" stop-color="#23201F"/>
      <stop offset="62%" stop-color="#3E322B"/>
      <stop offset="80%" stop-color="#141212"/>
      <stop offset="100%" stop-color="#060606"/>
    </linearGradient>
    <radialGradient id="vignette" cx="50%" cy="48%" r="72%">
      <stop offset="40%" stop-color="#000000" stop-opacity="0"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0.82"/>
    </radialGradient>
    <filter id="blurLg" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="42"/>
    </filter>
    <filter id="blurMd" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="16"/>
    </filter>
    <filter id="blurSm" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="4"/>
    </filter>
    <filter id="grain" x="0%" y="0%" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="3" seed="{seed}" result="n"/>
      <feColorMatrix type="saturate" values="0" in="n" result="d"/>
      <feComponentTransfer in="d" result="g"><feFuncA type="linear" slope="0.09"/></feComponentTransfer>
      <feBlend mode="screen" in="SourceGraphic" in2="g"/>
    </filter>
    {extra}
  </defs>"""


def particles(w: int, h: int, seed: int, count: int = 70, bias_x: float = 0.62) -> str:
    rnd = random.Random(seed)
    out = []
    for _ in range(count):
        x = rnd.uniform(0, w)
        y = rnd.uniform(0, h)
        # Bias toward the light source for a cinematic ember field
        if rnd.random() < 0.55:
            x = rnd.gauss(w * bias_x, w * 0.20)
            y = rnd.gauss(h * 0.46, h * 0.24)
        r = rnd.choice([0.6, 0.8, 1.1, 1.4, 2.0, 2.8])
        op = rnd.uniform(0.12, 0.8)
        col = rnd.choice([AMBER_SOFT, AMBER, "#FFD2A8", "#C9754B"])
        out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{col}" opacity="{op:.2f}"/>')
    return "\n    ".join(out)


def plate(w: int, h: int, title: str, seed: int, body: str, extra_defs: str = "") -> str:
    safe_title = title.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" aria-label="{safe_title}">
  <title>{safe_title}</title>
  {defs(seed, extra_defs)}
  <g filter="url(#grain)">
    <rect width="{w}" height="{h}" fill="{BG}"/>
    <rect width="{w}" height="{h}" fill="url(#ambient)"/>
    {body}
    <rect width="{w}" height="{h}" fill="url(#vignette)"/>
  </g>
</svg>
"""


def save(name: str, content: str) -> None:
    (OUT / f"{name}.svg").write_text(content, encoding="utf-8")


def horizon_grid(w: int, h: int, hy: float, vx: float, count: int = 15) -> str:
    lines = [f'<line x1="0" y1="{hy}" x2="{w}" y2="{hy}" stroke="{AMBER}" stroke-opacity="0.22" stroke-width="1"/>']
    for i in range(-count, count + 1):
        x = vx + i * (w / 9)
        lines.append(f'<line x1="{vx:.0f}" y1="{hy:.0f}" x2="{x:.0f}" y2="{h}" stroke="{AMBER}" stroke-opacity="0.08" stroke-width="1"/>')
    for j in range(1, 9):
        y = hy + (h - hy) * (j / 9) ** 1.8
        lines.append(f'<line x1="0" y1="{y:.1f}" x2="{w}" y2="{y:.1f}" stroke="{AMBER}" stroke-opacity="{0.03 + j * 0.009:.3f}" stroke-width="1"/>')
    return "\n    ".join(lines)


# 1. HERO — brutalist monolith, volumetric light shaft, reflective black plane
def hero() -> None:
    w, h = 1600, 900
    body = f"""
    <rect y="575" width="{w}" height="325" fill="url(#floor)"/>
    {horizon_grid(w, h, 575, 1080)}
    <ellipse cx="1140" cy="430" rx="470" ry="380" fill="url(#glow)" opacity="0.55" filter="url(#blurLg)"/>
    <polygon points="960,0 1230,0 1370,575 1020,575" fill="url(#shaft)" filter="url(#blurMd)" opacity="0.8"/>
    <polygon points="1040,0 1150,0 1250,575 1090,575" fill="{AMBER_SOFT}" opacity="0.08" filter="url(#blurMd)"/>
    <!-- distant architecture -->
    <path d="M0 575 L0 250 L130 250 L130 575 Z" fill="#0C0B0B"/>
    <path d="M180 575 L180 320 L290 320 L290 575 Z" fill="#0E0D0C"/>
    <path d="M330 575 L330 180 L470 180 L470 575 Z" fill="#0A0A0A"/>
    <path d="M470 575 L470 410 L610 410 L610 575 Z" fill="#100E0D"/>
    <path d="M1420 575 L1420 210 L1600 210 L1600 575 Z" fill="#0B0A0A"/>
    <!-- primary monolith -->
    <path d="M1055 575 L1055 96 L1230 42 L1230 575 Z" fill="url(#mono)"/>
    <path d="M1230 42 L1360 108 L1360 575 L1230 575 Z" fill="url(#monoDark)"/>
    <path d="M1055 96 L1230 42 L1360 108 L1188 162 Z" fill="#241C18"/>
    <path d="M1230 42 L1230 575" stroke="{AMBER_SOFT}" stroke-opacity="0.8" stroke-width="2"/>
    <path d="M1055 96 L1055 575" stroke="{AMBER}" stroke-opacity="0.22" stroke-width="1.5"/>
    <!-- glowing portal slit -->
    <rect x="1196" y="140" width="9" height="375" fill="{AMBER_SOFT}" opacity="0.92" filter="url(#blurSm)"/>
    <rect x="1198" y="140" width="4" height="375" fill="#FFE3C4" opacity="0.9"/>
    <!-- reflection -->
    <path d="M1055 575 L1230 575 L1230 830 L1055 740 Z" fill="url(#glow)" opacity="0.22" filter="url(#blurMd)"/>
    <rect x="1190" y="578" width="20" height="230" fill="{AMBER}" opacity="0.14" filter="url(#blurMd)"/>
    <!-- floating dust / embers -->
    {particles(w, h, 11, 95, 0.72)}
    """
    save("hero", plate(w, h, "Cinematic 3D monolith lit by a warm amber shaft", 7, body))


# 2. PROFILE — stylized silhouette bust in a dark 3D studio, placeholder portrait
def profile() -> None:
    w, h = 800, 1000
    body = f"""
    <ellipse cx="540" cy="380" rx="330" ry="420" fill="url(#glow)" opacity="0.45" filter="url(#blurLg)"/>
    {horizon_grid(w, h, 760, 420, 9)}
    <g opacity="0.14" stroke="{AMBER}" stroke-width="0.8" fill="none">
      <ellipse cx="390" cy="330" rx="110" ry="140"/>
      <ellipse cx="390" cy="330" rx="80" ry="140"/>
      <path d="M390 190 L390 470 M250 330 L530 330 M285 250 L495 410 M495 250 L285 410"/>
    </g>
    <!-- sculpted silhouette bust -->
    <path d="M395 205 C470 205 510 262 505 340 C502 395 476 435 448 456 L448 490 C510 505 570 545 592 625 L625 1000 L155 1000 L190 625 C212 545 272 505 334 490 L334 456 C304 435 280 395 278 340 C272 262 318 205 395 205 Z" fill="url(#metal)"/>
    <path d="M395 205 C470 205 510 262 505 340 C502 395 476 435 448 456 L448 490 C510 505 570 545 592 625 L625 1000" fill="none" stroke="url(#rim)" stroke-width="3.5"/>
    <path d="M395 205 C318 205 272 262 278 340 C280 395 304 435 334 456" fill="none" stroke="{AMBER}" stroke-opacity="0.14" stroke-width="1.5"/>
    <!-- visor / rim accents -->
    <path d="M320 325 C355 310 435 310 478 327" fill="none" stroke="{AMBER}" stroke-opacity="0.55" stroke-width="2" filter="url(#blurSm)"/>
    <path d="M448 490 C510 505 570 545 592 625" fill="none" stroke="{AMBER_SOFT}" stroke-opacity="0.6" stroke-width="1.6"/>
    <rect x="0" y="870" width="{w}" height="130" fill="#070707" opacity="0.55"/>
    {particles(w, h, 23, 45, 0.68)}
    """
    save("profile", plate(w, h, "Atmospheric 3D artist portrait placeholder", 19, body))


# 3. SHOWREEL POSTER
def showreel() -> None:
    w, h = 1600, 900
    body = f"""
    <rect y="600" width="{w}" height="300" fill="url(#floor)"/>
    {horizon_grid(w, h, 600, 800, 16)}
    <ellipse cx="800" cy="420" rx="520" ry="330" fill="url(#glow)" opacity="0.65" filter="url(#blurLg)"/>
    <circle cx="800" cy="420" r="130" fill="{AMBER}" opacity="0.16" filter="url(#blurMd)"/>
    <circle cx="800" cy="420" r="58" fill="{AMBER_SOFT}" opacity="0.35" filter="url(#blurMd)"/>
    <circle cx="800" cy="420" r="24" fill="#FFE6CC" opacity="0.85"/>
    <!-- canyon monoliths -->
    <path d="M0 600 L0 60 L180 120 L260 600 Z" fill="#0A0909"/>
    <path d="M180 120 L180 600" stroke="{AMBER}" stroke-opacity="0.24" stroke-width="2"/>
    <path d="M260 600 L340 220 L470 160 L520 600 Z" fill="#0E0C0B"/>
    <path d="M470 160 L470 600" stroke="{AMBER}" stroke-opacity="0.45" stroke-width="2"/>
    <path d="M1080 600 L1130 150 L1260 210 L1340 600 Z" fill="#0E0C0B"/>
    <path d="M1130 150 L1130 600" stroke="{AMBER}" stroke-opacity="0.45" stroke-width="2"/>
    <path d="M1340 600 L1420 90 L1600 40 L1600 600 Z" fill="#090808"/>
    <path d="M1420 90 L1420 600" stroke="{AMBER}" stroke-opacity="0.25" stroke-width="2"/>
    <!-- motion arcs -->
    <g fill="none" stroke="{AMBER}" stroke-linecap="round">
      <path d="M300 520 Q800 120 1320 510" stroke-opacity="0.28" stroke-width="1.5" stroke-dasharray="280 800"/>
      <path d="M200 430 Q800 660 1420 390" stroke-opacity="0.2" stroke-width="1" stroke-dasharray="360 900"/>
      <path d="M460 280 Q800 500 1180 260" stroke-opacity="0.32" stroke-width="1.2" stroke-dasharray="180 600"/>
    </g>
    {particles(w, h, 31, 110, 0.5)}
    """
    save("showreel-poster", plate(w, h, "Cinematic showreel placeholder still", 29, body))


# 4. MONOLITH / ENVIRONMENT
def monolith() -> None:
    w, h = 1200, 900
    body = f"""
    <rect y="640" width="{w}" height="260" fill="url(#floor)"/>
    {horizon_grid(w, h, 640, 600, 12)}
    <rect x="430" y="120" width="340" height="520" fill="#0B0A0A"/>
    <rect x="492" y="175" width="216" height="465" fill="url(#glow)" opacity="0.85"/>
    <rect x="530" y="210" width="140" height="430" fill="#FFE6CC" opacity="0.55" filter="url(#blurMd)"/>
    <rect x="568" y="210" width="64" height="430" fill="#FFF1E0" opacity="0.92"/>
    <polygon points="492,175 708,175 780,640 420,640" fill="url(#shaft)" opacity="0.35" filter="url(#blurMd)"/>
    <rect x="756" y="120" width="300" height="520" fill="url(#monoDark)"/>
    <rect x="756" y="120" width="300" height="520" fill="none" stroke="{AMBER}" stroke-opacity="0.18" stroke-width="2"/>
    <rect x="144" y="120" width="286" height="520" fill="url(#monoDark)"/>
    <rect x="430" y="120" width="340" height="55" fill="#151211"/>
    <path d="M568 640 L632 640 L710 900 L490 900 Z" fill="{AMBER}" opacity="0.14" filter="url(#blurMd)"/>
    <g stroke="{AMBER}" stroke-opacity="0.16" fill="none">
      <rect x="90" y="180" width="1020" height="460"/>
      <line x1="90" y1="180" x2="144" y2="120"/><line x1="1110" y1="180" x2="1056" y2="120"/>
    </g>
    {particles(w, h, 41, 75, 0.5)}
    """
    save("project-monolith", plate(w, h, "Demo concept: The Threshold environment", 37, body))


# 5. PRODUCT VISUALIZATION
def product() -> None:
    w, h = 1200, 900
    body = f"""
    <ellipse cx="660" cy="430" rx="430" ry="330" fill="url(#glow)" opacity="0.5" filter="url(#blurLg)"/>
    <rect y="720" width="{w}" height="180" fill="url(#floor)"/>
    <ellipse cx="600" cy="740" rx="270" ry="34" fill="#000" opacity="0.75" filter="url(#blurMd)"/>
    <ellipse cx="600" cy="735" rx="210" ry="18" fill="{AMBER}" opacity="0.2" filter="url(#blurMd)"/>
    <!-- floating cylindrical audio object -->
    <g transform="translate(600 430) rotate(-14)">
      <rect x="-210" y="-118" width="420" height="236" rx="118" fill="url(#metal)"/>
      <rect x="-210" y="-118" width="420" height="236" rx="118" fill="none" stroke="url(#rim)" stroke-width="3"/>
      <ellipse cx="-118" cy="0" rx="92" ry="118" fill="#141212" stroke="{AMBER}" stroke-opacity="0.35" stroke-width="2"/>
      <ellipse cx="-118" cy="0" rx="62" ry="82" fill="#0A0909" stroke="{AMBER}" stroke-opacity="0.5" stroke-width="1.5"/>
      <ellipse cx="-118" cy="0" rx="30" ry="40" fill="{AMBER}" opacity="0.22" filter="url(#blurSm)"/>
      <ellipse cx="-118" cy="0" rx="12" ry="16" fill="{AMBER_SOFT}" opacity="0.9"/>
      <path d="M20 -100 L160 -100" stroke="{AMBER_SOFT}" stroke-opacity="0.7" stroke-width="2"/>
      <path d="M20 -84 L110 -84" stroke="{AMBER}" stroke-opacity="0.3" stroke-width="1"/>
      <circle cx="140" cy="56" r="5" fill="{AMBER_SOFT}" opacity="0.9"/>
    </g>
    <path d="M270 260 Q600 130 930 260" fill="none" stroke="{AMBER}" stroke-opacity="0.12" stroke-width="1"/>
    {particles(w, h, 53, 40, 0.55)}
    """
    save("project-product", plate(w, h, "Demo concept: Obsidian acoustic object", 43, body))


# 6. CHARACTER ART
def character() -> None:
    w, h = 1200, 900
    body = f"""
    <ellipse cx="610" cy="400" rx="400" ry="390" fill="url(#glow)" opacity="0.42" filter="url(#blurLg)"/>
    <rect y="760" width="{w}" height="140" fill="#0A0909"/>
    <!-- plinth -->
    <path d="M400 760 L800 760 L840 900 L360 900 Z" fill="url(#monoDark)"/>
    <path d="M400 760 L800 760" stroke="{AMBER}" stroke-opacity="0.35" stroke-width="2"/>
    <!-- helmet -->
    <path d="M600 150 C720 150 778 232 770 355 C766 428 736 490 690 528 L690 585 L510 585 L510 528 C464 490 434 428 430 355 C422 232 480 150 600 150 Z" fill="url(#metal)"/>
    <path d="M600 150 C720 150 778 232 770 355 C766 428 736 490 690 528 L690 585" fill="none" stroke="url(#rim)" stroke-width="4"/>
    <path d="M600 150 C480 150 422 232 430 355 C434 428 464 490 510 528" fill="none" stroke="{AMBER}" stroke-opacity="0.2" stroke-width="2"/>
    <!-- faceplate & visor -->
    <path d="M480 320 Q600 280 720 320 L705 390 Q600 425 495 390 Z" fill="#080808" stroke="{AMBER}" stroke-opacity="0.35" stroke-width="1.5"/>
    <path d="M500 340 Q600 312 700 340 L690 372 Q600 396 510 372 Z" fill="{AMBER}" opacity="0.78" filter="url(#blurSm)"/>
    <path d="M520 344 Q600 324 680 344" fill="none" stroke="#FFE5C9" stroke-opacity="0.9" stroke-width="2"/>
    <!-- panel lines -->
    <g stroke="#000" stroke-opacity="0.7" stroke-width="2" fill="none">
      <path d="M600 150 L600 280 M470 440 L540 470 M730 440 L660 470 M510 585 L690 585"/>
    </g>
    <path d="M545 505 L655 505" stroke="{AMBER}" stroke-opacity="0.45" stroke-width="2"/>
    {particles(w, h, 67, 45, 0.62)}
    """
    save("project-character", plate(w, h, "Demo concept: Sentinel helmet bust", 59, body))


# 7. SCULPT / 3D MODELLING
def sculpt() -> None:
    w, h = 1200, 900
    ribbons = []
    for i in range(22):
        t = i / 21
        x = 260 + i * 31
        c1 = 280 + math.sin(t * math.pi) * 140
        c2 = 620 - math.cos(t * math.pi) * 150
        op = 0.10 + 0.55 * (t ** 1.4)
        ribbons.append(
            f'<path d="M{x:.0f} 700 C{x-90:.0f} {c1:.0f}, {x+160:.0f} {c2:.0f}, {x+60:.0f} 190" '
            f'fill="none" stroke="{AMBER if i % 3 == 0 else "#7A6A62"}" stroke-opacity="{op:.2f}" '
            f'stroke-width="{1.2 + t * 2.6:.1f}"/>'
        )
    body = f"""
    <ellipse cx="720" cy="450" rx="420" ry="340" fill="url(#glow)" opacity="0.38" filter="url(#blurLg)"/>
    <ellipse cx="600" cy="750" rx="340" ry="30" fill="#000" opacity="0.8" filter="url(#blurMd)"/>
    <path d="M430 700 C330 440, 690 200, 860 190" fill="none" stroke="url(#rim)" stroke-width="46" stroke-linecap="round" opacity="0.32" filter="url(#blurMd)"/>
    {''.join(ribbons)}
    <path d="M850 190 C950 260, 920 520, 720 700" fill="none" stroke="{AMBER_SOFT}" stroke-opacity="0.55" stroke-width="2"/>
    {particles(w, h, 71, 35, 0.68)}
    """
    save("project-sculpt", plate(w, h, "Demo concept: Parametric flow study", 61, body))


# 8. ANIMATION
def animation() -> None:
    w, h = 1200, 900
    rnd = random.Random(83)
    shards = []
    for _ in range(38):
        ang = rnd.uniform(0, math.tau)
        dist = rnd.uniform(110, 390)
        cx = 600 + math.cos(ang) * dist
        cy = 440 + math.sin(ang) * dist * 0.78
        size = rnd.uniform(8, 30)
        rot = math.degrees(ang) + rnd.uniform(-30, 30)
        op = rnd.uniform(0.25, 0.9)
        shards.append(
            f'<polygon points="0,{-size:.1f} {size*0.42:.1f},0 0,{size*0.7:.1f} {-size*0.35:.1f},0" '
            f'transform="translate({cx:.1f} {cy:.1f}) rotate({rot:.1f})" '
            f'fill="{"url(#mono)" if rnd.random() < 0.6 else "#181514"}" '
            f'stroke="{AMBER}" stroke-opacity="{op * 0.65:.2f}" stroke-width="1"/>'
        )
    body = f"""
    <ellipse cx="600" cy="440" rx="380" ry="300" fill="url(#glow)" opacity="0.6" filter="url(#blurLg)"/>
    <g fill="none" stroke="{AMBER}" stroke-linecap="round">
      <ellipse cx="600" cy="440" rx="330" ry="240" stroke-opacity="0.14" stroke-width="1" stroke-dasharray="240 90 40 120"/>
      <ellipse cx="600" cy="440" rx="240" ry="175" stroke-opacity="0.22" stroke-width="1.5" stroke-dasharray="160 70"/>
      <ellipse cx="600" cy="440" rx="150" ry="110" stroke-opacity="0.4" stroke-width="2" stroke-dasharray="90 40"/>
    </g>
    <circle cx="600" cy="440" r="76" fill="{AMBER}" opacity="0.3" filter="url(#blurMd)"/>
    <circle cx="600" cy="440" r="34" fill="{AMBER_SOFT}" opacity="0.9" filter="url(#blurSm)"/>
    <circle cx="600" cy="440" r="14" fill="#FFF0DE"/>
    {''.join(shards)}
    {particles(w, h, 89, 55, 0.5)}
    """
    save("project-animation", plate(w, h, "Demo concept: Kinetic orbit motion test", 79, body))


# 9. VFX
def vfx() -> None:
    w, h = 1200, 900
    rnd = random.Random(101)
    sparks = []
    for _ in range(130):
        ang = rnd.uniform(0, math.tau)
        dist = rnd.uniform(30, 430)
        x = 600 + math.cos(ang) * dist
        y = 470 + math.sin(ang) * dist * 0.8 - dist * 0.2
        r = rnd.uniform(0.8, 3.4)
        sparks.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{rnd.choice([AMBER_SOFT, "#FFE0BE", AMBER])}" opacity="{rnd.uniform(0.25, 0.95):.2f}"/>')
    body = f"""
    <ellipse cx="600" cy="460" rx="460" ry="340" fill="url(#glow)" opacity="0.45" filter="url(#blurLg)"/>
    <g fill="none" stroke="#241B17" stroke-width="52" opacity="0.85" filter="url(#blurMd)">
      <path d="M180 690 C300 460, 520 650, 650 420 C760 220, 950 360, 1080 220"/>
      <path d="M140 420 C320 300, 460 520, 680 330 C850 180, 980 440, 1160 320"/>
    </g>
    <g fill="none" stroke="{AMBER}" stroke-opacity="0.3" stroke-width="2" filter="url(#blurSm)">
      <path d="M210 650 C340 470, 510 610, 650 410 C770 240, 940 360, 1060 240"/>
      <path d="M180 420 C330 320, 470 500, 680 340 C840 210, 980 430, 1120 330"/>
    </g>
    <ellipse cx="600" cy="440" rx="140" ry="90" fill="{AMBER}" opacity="0.16" filter="url(#blurMd)"/>
    {''.join(sparks)}
    """
    save("project-vfx", plate(w, h, "Demo concept: Ember & smoke simulation", 97, body))


# 10. INTERIOR
def interior() -> None:
    w, h = 1200, 900
    body = f"""
    <polygon points="0,0 340,210 340,690 0,900" fill="#0D0C0C"/>
    <polygon points="1200,0 860,210 860,690 1200,900" fill="#0D0C0C"/>
    <polygon points="340,210 860,210 860,690 340,690" fill="#0A0909"/>
    <polygon points="0,900 340,690 860,690 1200,900" fill="url(#floor)"/>
    <rect x="470" y="300" width="260" height="300" fill="url(#glow)" opacity="0.55" filter="url(#blurMd)"/>
    <rect x="520" y="345" width="160" height="210" fill="#FFE6CC" opacity="0.24" filter="url(#blurMd)"/>
    <g stroke="{AMBER}" stroke-opacity="0.55" stroke-width="2">
      <line x1="340" y1="215" x2="860" y2="215"/>
      <line x1="340" y1="685" x2="860" y2="685"/>
      <line x1="345" y1="210" x2="345" y2="690"/>
      <line x1="855" y1="210" x2="855" y2="690"/>
    </g>
    <g stroke="{AMBER}" stroke-opacity="0.3" stroke-width="1.5">
      <line x1="0" y1="120" x2="340" y2="260"/><line x1="1200" y1="120" x2="860" y2="260"/>
      <line x1="0" y1="780" x2="340" y2="640"/><line x1="1200" y1="780" x2="860" y2="640"/>
    </g>
    <g fill="none" stroke="{AMBER}" stroke-opacity="0.1">
      <rect x="300" y="180" width="600" height="540"/><rect x="260" y="150" width="680" height="600"/>
    </g>
    {particles(w, h, 109, 50, 0.5)}
    """
    save("project-interior", plate(w, h, "Demo concept: Brutalist corridor study", 103, body))


# 11. DETAIL — WIREFRAME BREAKDOWN
def wireframe() -> None:
    w, h = 1200, 900
    lines = []
    for i in range(0, 1200, 60):
        lines.append(f'<line x1="{i}" y1="0" x2="{i}" y2="900" stroke="{AMBER}" stroke-opacity="0.07" stroke-width="1"/>')
    for j in range(0, 900, 60):
        lines.append(f'<line x1="0" y1="{j}" x2="1200" y2="{j}" stroke="{AMBER}" stroke-opacity="0.07" stroke-width="1"/>')
    body = f"""
    {''.join(lines)}
    <ellipse cx="620" cy="450" rx="360" ry="300" fill="url(#glow)" opacity="0.2" filter="url(#blurLg)"/>
    <g fill="none" stroke="{AMBER}" stroke-opacity="0.65" stroke-width="1.4">
      <path d="M600 140 L860 280 L860 640 L600 780 L340 640 L340 280 Z"/>
      <path d="M600 140 L600 460 L860 280 M600 460 L340 280 M600 460 L600 780"/>
      <path d="M340 280 L600 460 L860 280 M340 640 L600 460 L860 640"/>
      <path d="M470 210 L730 350 L730 570 L470 710 L470 210"/>
    </g>
    <g fill="{AMBER_SOFT}">
      <circle cx="600" cy="140" r="4"/><circle cx="860" cy="280" r="4"/><circle cx="860" cy="640" r="4"/>
      <circle cx="600" cy="780" r="4"/><circle cx="340" cy="640" r="4"/><circle cx="340" cy="280" r="4"/>
      <circle cx="600" cy="460" r="5"/>
    </g>
    <path d="M600 140 L860 280 L860 640 L600 780 Z" fill="url(#monoDark)" opacity="0.35"/>
    """
    save("detail-wireframe", plate(w, h, "Demo breakdown: Geometry and topology study", 113, body))


# 12. DETAIL — LIGHTING STUDY
def lighting() -> None:
    w, h = 1200, 900
    body = f"""
    <ellipse cx="830" cy="280" rx="420" ry="320" fill="url(#glow)" opacity="0.72" filter="url(#blurLg)"/>
    <ellipse cx="560" cy="720" rx="380" ry="45" fill="#000" opacity="0.7" filter="url(#blurMd)"/>
    <path d="M340 760 C340 440, 480 210, 700 210 C900 210, 960 480, 880 760 Z" fill="url(#metal)"/>
    <path d="M340 760 C340 440, 480 210, 700 210 C900 210, 960 480, 880 760" fill="none" stroke="url(#rim)" stroke-width="5"/>
    <path d="M520 300 C620 260, 780 290, 840 420" fill="none" stroke="{AMBER_SOFT}" stroke-opacity="0.45" stroke-width="3" filter="url(#blurSm)"/>
    <path d="M430 620 C520 540, 700 540, 820 620" fill="none" stroke="#000" stroke-opacity="0.6" stroke-width="3"/>
    {particles(w, h, 127, 35, 0.7)}
    """
    save("detail-lighting", plate(w, h, "Demo breakdown: Rim lighting and material study", 131, body))


if __name__ == "__main__":
    hero()
    profile()
    showreel()
    monolith()
    product()
    character()
    sculpt()
    animation()
    vfx()
    interior()
    wireframe()
    lighting()
    print(f"Generated {len(list(OUT.glob('*.svg')))} art plates in {OUT}")
