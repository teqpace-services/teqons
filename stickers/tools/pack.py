#!/usr/bin/env python3
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from gen import *

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "starter")
NAVY, RED = "#011B33", "#BC2229"


def line(d, w=8, color=NAVY, extra=""):
    return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"{extra}/>'


def sparkle(x, y, r, color=RED):
    d = f"M{x},{y-r}Q{x+r*.18},{y-r*.18} {x+r},{y}Q{x+r*.18},{y+r*.18} {x},{y+r}Q{x-r*.18},{y+r*.18} {x-r},{y}Q{x-r*.18},{y-r*.18} {x},{y-r}Z"
    return (f'<path d="{d}" fill="{color}" stroke="{NAVY}" stroke-width="4" stroke-linejoin="round"/>', f'<path d="{d}"/>')


def heart(x, y, s, color=RED):
    d = (f"M{x},{y+s*.9}C{x-s*1.3},{y+s*.1} {x-s*1.1},{y-s*1.0} {x-s*.5},{y-s*.95}"
         f"C{x-s*.15},{y-s*.92} {x},{y-s*.6} {x},{y-s*.45}C{x},{y-s*.6} {x+s*.15},{y-s*.92} {x+s*.5},{y-s*.95}"
         f"C{x+s*1.1},{y-s*1.0} {x+s*1.3},{y+s*.1} {x},{y+s*.9}Z")
    return (f'<path d="{d}" fill="url(#tr)" stroke="{NAVY}" stroke-width="5" stroke-linejoin="round"/>'
            f'<ellipse cx="{x-s*.5}" cy="{y-s*.45}" rx="{s*.18}" ry="{s*.12}" transform="rotate(-35 {x-s*.5} {y-s*.45})" fill="#fff" opacity=".7"/>',
            f'<path d="{d}"/>')


def qmark(x, y, s, rot=0, color=RED):
    t = f'translate({x},{y}) rotate({rot}) scale({s})'
    d = "M-14,-14C-14,-34 18,-36 18,-14C18,0 2,0 2,14"
    art = (f'<g transform="{t}">' + line(d, 22, NAVY) + line(d, 11, color) +
           f'<circle cx="2" cy="34" r="10" fill="{color}" stroke="{NAVY}" stroke-width="5"/></g>')
    sil = f'<g transform="{t}" stroke-width="{26/s:.2f}"><path d="{d}" fill="none" stroke-width="{(22+26)/s:.2f}"/><circle cx="2" cy="34" r="10"/></g>'
    return art, sil


def bang(x, y, s, rot=0, color=RED):
    t = f'translate({x},{y}) rotate({rot}) scale({s})'
    art = (f'<g transform="{t}"><path d="M-9,-40L9,-40L6,10L-6,10Z" fill="{color}" stroke="{NAVY}" stroke-width="5" stroke-linejoin="round"/>'
           f'<circle cx="0" cy="28" r="9" fill="{color}" stroke="{NAVY}" stroke-width="5"/></g>')
    sil = f'<g transform="{t}" stroke-width="{26/s:.2f}"><path d="M-9,-40L9,-40L6,10L-6,10Z"/><circle cx="0" cy="28" r="9"/></g>'
    return art, sil


def burst_lines(cx, cy, r1, r2, angles, w=9, color=RED):
    import math
    art, sil = [], []
    for a in angles:
        ra = math.radians(a)
        x1, y1 = cx + r1 * math.cos(ra), cy + r1 * math.sin(ra)
        x2, y2 = cx + r2 * math.cos(ra), cy + r2 * math.sin(ra)
        d = f"M{x1:.1f},{y1:.1f}L{x2:.1f},{y2:.1f}"
        art.append(line(d, w, color))
        sil.append(f'<path d="{d}"/>')
    return "".join(art), "".join(sil)


stickers = []


def make(fname, phrase, emoji, build):
    st = Sticker()
    build(st)
    size = render(st, f"TeqMoji: {phrase}", os.path.join(OUT, fname))
    stickers.append({"file": fname, "phrase": phrase, "emoji": emoji})
    print(fname, size)


# 1. No wahala: chilled, eyes closed, thumbs up
def no_wahala(st):
    mascot(st, 246, 206, 1.08, rot=-6, eyes="closed", mouth_k="smile", brow="raise")
    a, s = hand("thumb", 390, 236, rot=8, sc=1.15); st.add(a, s, front=True)
    a, s = hand("mitt", 112, 268, rot=-20, sc=1.0); st.add(a, s, front=True)
    for x, y, r in ((420, 120, 20), (88, 98, 13)):
        a, s = sparkle(x, y, r, "#FFBE3D"); st.add(a, s)
    text(st, "No wahala", 442, 70, rot=-3)


# 2. E don happen: shocked, hands on cheeks, burst lines
def e_don_happen(st):
    a, s = burst_lines(256, 190, 150, 190, [-160, -135, -110, -70, -45, -20], 10)
    st.add(a, s)
    mascot(st, 256, 206, 1.08, eyes="wide", mouth_k="O", brow="raise")
    a, s = hand("mitt", 158, 238, rot=-10, sc=1.0); st.add(a, s, front=True)
    a, s = hand("mitt", 354, 238, rot=10, sc=1.0, flip=True); st.add(a, s, front=True)
    a, s = bang(440, 230, 1.0, rot=12); st.add(a, s)
    text(st, "E don happen!", 442, 60, color=RED, rot=-3)


# 3. Abeg: pleading, puppy eyes, hands together
def abeg(st):
    mascot(st, 256, 200, 1.1, eyes="shiny", mouth_k="pout", brow="worried")
    a, s = hand("mitt", 238, 316, rot=18, sc=1.0); st.add(a, s, front=True)
    a, s = hand("mitt", 274, 316, rot=-18, sc=1.0, flip=True); st.add(a, s, front=True)
    a, s = sparkle(110, 120, 16, "#8FD3FF"); st.add(a, s)
    a, s = sparkle(404, 104, 12, "#8FD3FF"); st.add(a, s)
    text(st, "Abeg", 442, 82, rot=-2)


# 4. Wetin?: confused, one brow up, palms up shrug, question marks
def wetin(st):
    mascot(st, 250, 210, 1.06, rot=8, eyes="side", mouth_k="wavy", brow="one")
    a, s = hand("mitt", 108, 262, rot=-70, sc=1.0); st.add(a, s, front=True)
    a, s = hand("mitt", 392, 262, rot=70, sc=1.0, flip=True); st.add(a, s, front=True)
    a, s = qmark(400, 96, 1.2, rot=14); st.add(a, s)
    a, s = qmark(104, 110, 0.85, rot=-14, color=NAVY); st.add(a, s)
    text(st, "Wetin?", 442, 80, color=RED, rot=-3)


# 5. Na so: knowing, half-lidded eyes, smirk, pointing out
def na_so(st):
    mascot(st, 232, 206, 1.08, rot=-4, eyes="half", mouth_k="smirk", brow="flat")
    a, s = hand("point", 352, 262, rot=-18, sc=1.05); st.add(a, s, front=True)
    a, s = hand("fist", 118, 270, rot=0, sc=0.95); st.add(a, s, front=True)
    a, s = burst_lines(418, 238, 4, 30, [-40, -10, 20], 8, NAVY); st.add(a, s)
    text(st, "Na so", 442, 82, rot=-2)


# 6. God abeg: looking up, praying, sweat, light rays
def god_abeg(st):
    mascot(st, 256, 214, 1.06, rot=0, eyes="up", mouth_k="small_o", brow="worried", sweat=(80, -78))
    a, s = hand("mitt", 236, 318, rot=14, sc=1.0); st.add(a, s, front=True)
    a, s = hand("mitt", 276, 318, rot=-14, sc=1.0, flip=True); st.add(a, s, front=True)
    for x, y, r in ((96, 80, 18), (420, 70, 22), (440, 170, 12)):
        a, s = sparkle(x, y, r, "#FFBE3D"); st.add(a, s)
    text(st, "God abeg", 442, 74, rot=-2)


# 7. Oya!: fired up, fist pump, determined grin
def oya(st):
    a, s = burst_lines(256, 200, 152, 186, [-160, -130, -100, 190], 10)
    st.add(a, s)
    mascot(st, 256, 214, 1.06, rot=6, eyes=("squint", "squint"), mouth_k="grin", brow="angry")
    a, s = hand("fist", 384, 150, rot=16, sc=1.1); st.add(a, s, front=True)
    a, s = burst_lines(384, 150, 44, 64, [-100, -60, -20], 8, NAVY); st.add(a, s)
    a, s = hand("fist", 118, 286, rot=-10, sc=1.0); st.add(a, s, front=True)
    text(st, "Oya!", 442, 88, color=RED, rot=-4)


# 8. Sharp sharp: dashing sideways, speed lines, sweat
def sharp_sharp(st):
    for y, x1, x2 in ((150, 30, 110), (210, 20, 96), (270, 40, 112)):
        d = f"M{x1},{y}L{x2},{y}"
        st.add(line(d, 10, NAVY), f'<path d="{d}"/>')
    puffs = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fff" stroke="{NAVY}" stroke-width="5"/>'
                    for x, y, r in ((150, 336, 18), (118, 326, 13), (96, 340, 9)))
    st.add(puffs, "".join(f'<circle cx="{x}" cy="{y}" r="{r}"/>' for x, y, r in ((150, 336, 18), (118, 326, 13), (96, 340, 9))))
    mascot(st, 286, 206, 1.04, rot=14, eyes="open", mouth_k="bigsmile", brow="angry", eye_dx=10, sweat=(-96, -60))
    a, s = hand("fist", 412, 226, rot=20, sc=0.95); st.add(a, s, front=True)
    a, s = hand("fist", 182, 296, rot=-20, sc=0.95); st.add(a, s, front=True)
    text(st, "Sharp sharp!", 442, 64, rot=-4)


# 9. I no fit shout: eye roll, waving it off
def i_no_fit_shout(st):
    mascot(st, 246, 206, 1.06, rot=-5, eyes="roll", mouth_k="meh", brow="flat")
    a, s = hand("mitt", 392, 214, rot=24, sc=1.05, flip=True); st.add(a, s, front=True)
    a, s = burst_lines(392, 214, 46, 64, [-60, -30, 0], 7, NAVY); st.add(a, s)
    a, s = hand("mitt", 116, 284, rot=-30, sc=0.95); st.add(a, s, front=True)
    text(st, "I no fit shout", 442, 56, rot=-3, tl=430)


# 10. Chop life: shades on, peace sign, confetti
def chop_life(st):
    shades = (f'<path d="M-66,-30L66,-30" stroke="{NAVY}" stroke-width="8" stroke-linecap="round"/>'
              f'<path d="M-66,-32L-12,-32Q-10,6 -40,6Q-66,6 -66,-32Z" fill="{NAVY}" stroke="{NAVY}" stroke-width="6" stroke-linejoin="round"/>'
              f'<path d="M66,-32L12,-32Q10,6 40,6Q66,6 66,-32Z" fill="{NAVY}" stroke="{NAVY}" stroke-width="6" stroke-linejoin="round"/>'
              f'<path d="M-56,-24L-40,-24M22,-24L38,-24" stroke="{RED}" stroke-width="6" stroke-linecap="round"/>'
              f'<path d="M-58,-14L-48,-14M20,-14L30,-14" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>')
    confetti = [(70, 90, RED, 20), (430, 80, "#FFBE3D", -30), (66, 290, "#8FD3FF", 40), (450, 190, RED, 10),
                (160, 46, "#8FD3FF", -20), (370, 40, RED, 35)]
    for x, y, c, r in confetti:
        art = f'<rect x="{x-14}" y="{y-7}" width="28" height="14" rx="4" transform="rotate({r} {x} {y})" fill="{c}" stroke="{NAVY}" stroke-width="4"/>'
        st.add(art, f'<rect x="{x-14}" y="{y-7}" width="28" height="14" rx="4" transform="rotate({r} {x} {y})"/>')
    mascot(st, 256, 212, 1.06, rot=-4, eyes="closed", mouth_k="grin", brow="", extra_face=shades)
    a, s = hand("peace", 392, 204, rot=16, sc=1.0); st.add(a, s, front=True)
    a, s = hand("mitt", 120, 226, rot=-40, sc=1.0); st.add(a, s, front=True)
    text(st, "Chop life!", 442, 72, color=RED, rot=-3)


# 11. Thank you o: happy eyes, holding a big heart
def thank_you_o(st):
    mascot(st, 256, 202, 1.06, rot=0, eyes="happy", mouth_k="bigsmile", brow="")
    a, s = heart(256, 302, 50); st.add(a, s, front=True)
    a, s = hand("mitt", 196, 300, rot=-60, sc=0.9); st.add(a, s, front=True)
    a, s = hand("mitt", 316, 300, rot=60, sc=0.9, flip=True); st.add(a, s, front=True)
    for x, y, sz in ((92, 110, 18), (420, 96, 22)):
        a, s = heart(x, y, sz); st.add(a, s)
    text(st, "Thank you o!", 442, 62, rot=-3)


# 12. Japa: waving bye, suitcase in hand, plane taking off
def japa(st):
    plane_t = "translate(410,84) rotate(-24) scale(1.0)"
    plane_d = ("M-46,-4L28,-6Q48,-6 50,0Q48,6 28,6L-46,4Z M2,-4L-16,-34L-4,-34L18,-4Z M2,4L-16,34L-4,34L18,4Z "
               "M-38,-3L-48,-18L-40,-18L-28,-3Z")
    st.add(f'<g transform="{plane_t}"><path d="{plane_d}" fill="#fff" stroke="{NAVY}" stroke-width="5" stroke-linejoin="round"/>'
           f'<path d="M-30,0L30,0" stroke="{RED}" stroke-width="5" stroke-linecap="round"/></g>',
           f'<g transform="{plane_t}"><path d="{plane_d}"/></g>')
    trail = "M120,200Q220,180 300,130Q330,112 350,108"
    st.add(line(trail, 6, NAVY, ' stroke-dasharray="2 16" opacity=".5"'))
    mascot(st, 236, 216, 1.0, rot=-8, eyes=("open", "happy"), mouth_k="bigsmile", brow="raise")
    # suitcase
    case = (f'<path d="M386,262L386,248Q386,238 396,238L418,238Q428,238 428,248L428,262" fill="none" stroke="{NAVY}" stroke-width="7"/>'
            f'<rect x="362" y="258" width="92" height="76" rx="14" fill="url(#tr)" stroke="{NAVY}" stroke-width="6"/>'
            f'<path d="M384,262L384,330M432,262L432,330" stroke="{NAVY}" stroke-width="5" opacity=".6"/>'
            f'<rect x="398" y="282" width="20" height="14" rx="3" fill="#fff" stroke="{NAVY}" stroke-width="3"/>')
    st.add(case, '<rect x="362" y="238" width="92" height="96" rx="14"/>')
    a, s = hand("fist", 408, 244, rot=0, sc=0.8); st.add(a, s, front=True)
    a, s = hand("mitt", 98, 184, rot=-24, sc=1.0); st.add(a, s, front=True)
    a, s = burst_lines(98, 184, 44, 60, [-170, -140, -110], 7, NAVY); st.add(a, s)
    text(st, "Japa!", 442, 86, color=RED, rot=-4)


make("no-wahala.svg", "No wahala", ["😌", "👍"], no_wahala)
make("e-don-happen.svg", "E don happen", ["😱", "😮"], e_don_happen)
make("abeg.svg", "Abeg", ["🥺", "🙏"], abeg)
make("wetin.svg", "Wetin?", ["🤨", "❓"], wetin)
make("na-so.svg", "Na so", ["😏", "👉"], na_so)
make("god-abeg.svg", "God abeg", ["🙏", "😰"], god_abeg)
make("oya.svg", "Oya!", ["💪", "🔥"], oya)
make("sharp-sharp.svg", "Sharp sharp", ["🏃", "⚡"], sharp_sharp)
make("i-no-fit-shout.svg", "I no fit shout", ["🙄", "😒"], i_no_fit_shout)
make("chop-life.svg", "Chop life", ["😎", "🎉", "✌️"], chop_life)
make("thank-you-o.svg", "Thank you o", ["🙏", "❤️", "😊"], thank_you_o)
make("japa.svg", "Japa", ["✈️", "🧳", "👋"], japa)


# tray icon: Teq's face only
def tray():
    st = Sticker()
    mascot(st, 256, 292, 1.7, eyes="open", mouth_k="bigsmile", brow="", feet=False)
    return st


st = tray()
svg_path = os.path.join(OUT, "tray.svg")
render(st, "TeqMoji Starter", svg_path)

pack = {"name": "TeqMoji Starter", "publisher": "Teqpace", "tray": "tray.svg", "stickers": stickers}
with open(os.path.join(OUT, "pack.json"), "w") as fh:
    json.dump(pack, fh, ensure_ascii=False, indent=2)
    fh.write("\n")


# keep every sticker inside the 16 px safe margin: measure, then wrap content in a fitting transform
import subprocess, re
LO, HI = 18, 494
for f in sorted(os.listdir(OUT)):
    if not f.endswith(".svg"):
        continue
    p = os.path.join(OUT, f)
    svg = open(p).read()
    png = subprocess.run(["rsvg-convert", "-w", "512", p], capture_output=True, check=True).stdout
    bb = subprocess.run(["magick", "-", "-format", "%@", "info:"], input=png, capture_output=True, check=True).stdout.decode()
    w, h, x, y = map(int, re.match(r"(\d+)x(\d+)\+(\d+)\+(\d+)", bb).groups())
    if x >= LO and y >= LO and x + w <= HI and y + h <= HI:
        continue
    k = min(1.0, (HI - LO) / w, (HI - LO) / h)
    nw, nh = w * k, h * k
    nx = min(max(LO, 256 - nw / 2 if x < LO and x + w > HI else x * k + (256 - 256 * k)), HI - nw)
    nx = min(max(nx, LO), HI - nw)
    ny = min(max(y * k + (256 - 256 * k), LO), HI - nh)
    tx, ty = nx - x * k, ny - y * k
    head, rest = svg.split("</defs>", 1)
    body, tail = rest.rsplit("</svg>", 1)
    svg = f'{head}</defs><g transform="translate({tx:.1f} {ty:.1f}) scale({k:.4f})">{body}</g></svg>{tail}'
    open(p, "w").write(svg)
    print("fitted", f, round(k, 3), round(tx, 1), round(ty, 1))
