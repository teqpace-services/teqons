#!/usr/bin/env python3
"""Generator for TeqMoji Starter stickers. Writes SVGs into stickers/starter/."""
import json, os, sys


NAVY = "#011B33"
RED = "#BC2229"
FONT = "Arial Rounded MT Bold, Nunito, Arial Black, sans-serif"
OUTLINE = 26      # white sticker border width (absolute px)
INK = 6           # navy line weight on the character (local units)

DEFS = f"""<defs>
<radialGradient id="tb" cx=".36" cy=".3" r=".78">
<stop offset="0" stop-color="#FFE7A3"/><stop offset=".5" stop-color="#FFBE3D"/><stop offset="1" stop-color="#EE8A1C"/>
</radialGradient>
<radialGradient id="th" cx=".38" cy=".32" r=".8">
<stop offset="0" stop-color="#FFE1A0"/><stop offset="1" stop-color="#F29A26"/>
</radialGradient>
<radialGradient id="tr" cx=".35" cy=".3" r=".75">
<stop offset="0" stop-color="#F0525A"/><stop offset="1" stop-color="{RED}"/>
</radialGradient>
</defs>"""

BODY = "M0,-104C68,-104 104,-56 104,8C104,72 62,104 0,104C-62,104 -104,72 -104,8C-104,-56 -68,-104 0,-104Z"


class Sticker:
    def __init__(self):
        self.back_art, self.back_sil = [], []   # absolute coords, behind mascot
        self.front_art, self.front_sil = [], []  # absolute coords, in front of mascot
        self.text = []

    def add(self, art, sil=None, front=False):
        (self.front_art if front else self.back_art).append(art)
        if sil:
            (self.front_sil if front else self.back_sil).append(sil)


# ---------------------------------------------------------------- mascot parts
def eye(kind, x, y, side):
    """side: -1 left, +1 right. Returns svg (local coords)."""
    s = ""
    if kind == "open":
        s += f'<ellipse cx="{x}" cy="{y}" rx="15" ry="21" fill="{NAVY}"/>'
        s += f'<circle cx="{x+5}" cy="{y-8}" r="5.5" fill="#fff"/><circle cx="{x-5}" cy="{y+8}" r="2.5" fill="#fff"/>'
    elif kind == "shiny":
        s += f'<ellipse cx="{x}" cy="{y}" rx="19" ry="25" fill="{NAVY}"/>'
        s += f'<path d="M{x-15},{y+9}Q{x},{y+22} {x+15},{y+9}" fill="none" stroke="#7FC8F8" stroke-width="4" stroke-linecap="round"/>'
        s += f'<circle cx="{x+6}" cy="{y-9}" r="8" fill="#fff"/><circle cx="{x-7}" cy="{y+5}" r="4" fill="#fff"/>'
    elif kind in ("wide", "up", "side", "roll"):
        rx, ry = 20, 25
        px, py, pr = 0, 0, 11
        if kind == "up":
            px, py = 2 * side, -11
        if kind == "side":
            px, py = 9, 2
        if kind == "roll":
            px, py, pr = 3 * side, -15, 10
        cid = f"ec{'L' if side < 0 else 'R'}"
        s += f'<clipPath id="{cid}"><ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}"/></clipPath>'
        s += f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="#fff"/>'
        s += f'<g clip-path="url(#{cid})"><circle cx="{x+px}" cy="{y+py}" r="{pr}" fill="{NAVY}"/>'
        s += f'<circle cx="{x+px+4}" cy="{y+py-4}" r="3.5" fill="#fff"/>'
        if kind == "roll":  # heavy upper lid
            s += f'<rect x="{x-rx}" y="{y-ry}" width="{2*rx}" height="{ry*0.55}" fill="url(#th)"/>'
        s += '</g>'
        s += f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="none" stroke="{NAVY}" stroke-width="5"/>'
        if kind == "roll":
            s += f'<path d="M{x-rx-1},{y-ry*0.45}Q{x},{y-ry*0.6} {x+rx+1},{y-ry*0.45}" fill="none" stroke="{NAVY}" stroke-width="6" stroke-linecap="round"/>'
    elif kind == "happy":
        s += f'<path d="M{x-15},{y+6}Q{x},{y-18} {x+15},{y+6}" fill="none" stroke="{NAVY}" stroke-width="8" stroke-linecap="round"/>'
    elif kind == "closed":
        s += f'<path d="M{x-15},{y-2}Q{x},{y+12} {x+15},{y-2}" fill="none" stroke="{NAVY}" stroke-width="8" stroke-linecap="round"/>'
    elif kind == "half":
        s += f'<path d="M{x-16},{y-2}A16,17 0 0 0 {x+16},{y-2}Z" fill="{NAVY}"/>'
        s += f'<circle cx="{x+5}" cy="{y+5}" r="3.5" fill="#fff"/>'
        s += f'<path d="M{x-20},{y-3}L{x+20},{y-3}" stroke="{NAVY}" stroke-width="7" stroke-linecap="round"/>'
    elif kind == "squint":
        d = side * -1  # chevron points to centre
        s += f'<path d="M{x-12*d},{y-12}L{x+12*d},{y}L{x-12*d},{y+12}" fill="none" stroke="{NAVY}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'
    return s


def mouth(kind):
    y = 38
    if kind == "smile":
        return f'<path d="M-22,{y-4}Q0,{y+18} 22,{y-4}" fill="none" stroke="{NAVY}" stroke-width="7" stroke-linecap="round"/>'
    if kind == "bigsmile":
        return (f'<path d="M-24,{y-8}Q0,{y-4} 24,{y-8}Q22,{y+22} 0,{y+22}Q-22,{y+22} -24,{y-8}Z" fill="{NAVY}" stroke="{NAVY}" stroke-width="4" stroke-linejoin="round"/>'
                f'<path d="M-12,{y+16}Q0,{y+6} 12,{y+16}Q6,{y+21} 0,{y+21}Q-6,{y+21} -12,{y+16}Z" fill="{RED}"/>')
    if kind == "grin":
        return (f'<path d="M-32,{y-10}Q0,{y-4} 32,{y-10}Q30,{y+30} 0,{y+30}Q-30,{y+30} -32,{y-10}Z" fill="{NAVY}" stroke="{NAVY}" stroke-width="4" stroke-linejoin="round"/>'
                f'<path d="M-27,{y-6}Q0,{y-1} 27,{y-6}L25,{y+3}Q0,{y+8} -25,{y+3}Z" fill="#fff"/>'
                f'<path d="M-15,{y+24}Q0,{y+12} 15,{y+24}Q8,{y+29} 0,{y+29}Q-8,{y+29} -15,{y+24}Z" fill="{RED}"/>')
    if kind == "O":
        return (f'<ellipse cx="0" cy="{y+4}" rx="14" ry="19" fill="{NAVY}"/>'
                f'<ellipse cx="0" cy="{y+14}" rx="8" ry="5" fill="{RED}"/>')
    if kind == "flat":
        return f'<path d="M-15,{y}L15,{y}" stroke="{NAVY}" stroke-width="7" stroke-linecap="round"/>'
    if kind == "wavy":
        return f'<path d="M-22,{y+2}q5.5,-8 11,0t11,0t11,0t11,0" fill="none" stroke="{NAVY}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'
    if kind == "smirk":
        return f'<path d="M-16,{y+2}Q4,{y+10} 20,{y-8}" fill="none" stroke="{NAVY}" stroke-width="7" stroke-linecap="round"/>'
    if kind == "pout":
        return f'<path d="M-12,{y+8}Q0,{y-4} 12,{y+8}" fill="none" stroke="{NAVY}" stroke-width="7" stroke-linecap="round"/>'
    if kind == "meh":
        return f'<path d="M-12,{y+5}L16,{y-2}" stroke="{NAVY}" stroke-width="7" stroke-linecap="round"/>'
    if kind == "small_o":
        return f'<ellipse cx="0" cy="{y+2}" rx="8" ry="9" fill="{NAVY}"/>'
    return ""


def brows(kind):
    y, st = -56, f'fill="none" stroke="{NAVY}" stroke-width="7" stroke-linecap="round"'
    if kind == "raise":
        return f'<path d="M-52,{y}Q-38,{y-12} -24,{y}" {st}/><path d="M24,{y}Q38,{y-12} 52,{y}" {st}/>'
    if kind == "worried":
        return f'<path d="M-54,{y+6}L-26,{y-6}" {st}/><path d="M26,{y-6}L54,{y+6}" {st}/>'
    if kind == "angry":
        return f'<path d="M-54,{y-6}L-24,{y+6}" {st}/><path d="M24,{y+6}L54,{y-6}" {st}/>'
    if kind == "one":
        return f'<path d="M-54,{y-4}Q-38,{y-20} -22,{y-6}" {st}/><path d="M24,{y+6}L52,{y+4}" {st}/>'
    if kind == "flat":
        return f'<path d="M-52,{y-2}L-26,{y-2}" {st}/><path d="M26,{y-2}L52,{y-2}" {st}/>'
    return ""


def mascot(st, cx, cy, sc=1.0, rot=0, eyes="open", mouth_k="smile", brow="", cheeks=True,
           feet=True, eye_dx=0, extra_face="", sweat=None):
    """Draw Teq. Returns nothing; appends to sticker as the main layer."""
    t = f'translate({cx},{cy}) rotate({rot}) scale({sc})'
    art = [f'<g transform="{t}">']
    sil = [f'<g transform="{t}" stroke-width="{OUTLINE/sc:.2f}">']
    if feet:
        for fx in (-46, 46):
            art.append(f'<ellipse cx="{fx}" cy="100" rx="30" ry="15" fill="url(#th)" stroke="{NAVY}" stroke-width="{INK}"/>')
            sil.append(f'<ellipse cx="{fx}" cy="100" rx="30" ry="15"/>')
    # antenna: sprout with red bead (Teq's signature)
    art.append(f'<path d="M0,-102C0,-120 6,-132 16,-140" fill="none" stroke="{NAVY}" stroke-width="{INK}" stroke-linecap="round"/>')
    art.append(f'<circle cx="20" cy="-146" r="13" fill="url(#tr)" stroke="{NAVY}" stroke-width="{INK}"/>')
    art.append('<circle cx="16" cy="-150" r="4" fill="#fff" opacity=".8"/>')
    sil.append('<path d="M0,-102C0,-120 6,-132 16,-140"/><circle cx="20" cy="-146" r="13"/>')
    # body
    art.append(f'<path d="{BODY}" fill="url(#tb)" stroke="{NAVY}" stroke-width="{INK}"/>')
    sil.append(f'<path d="{BODY}"/>')
    art.append('<ellipse cx="-46" cy="-62" rx="26" ry="14" transform="rotate(-32 -46 -62)" fill="#fff" opacity=".55"/>')
    art.append('<circle cx="-72" cy="-34" r="6" fill="#fff" opacity=".45"/>')
    # face
    if cheeks:
        art.append('<ellipse cx="-64" cy="24" rx="16" ry="10" fill="#F2575F" opacity=".38"/><ellipse cx="64" cy="24" rx="16" ry="10" fill="#F2575F" opacity=".38"/>')
    art.append(brows(brow))
    if isinstance(eyes, tuple):
        el, er = eyes
    else:
        el = er = eyes
    art.append(eye(el, -38 + eye_dx, -14, -1))
    art.append(eye(er, 38 + eye_dx, -14, 1))
    art.append(f'<g transform="translate({eye_dx},0)">{mouth(mouth_k)}</g>')
    if sweat:
        sx, sy = sweat
        art.append(f'<path d="M{sx},{sy}C{sx+12},{sy+16} {sx+14},{sy+26} {sx},{sy+30}C{sx-14},{sy+26} {sx-12},{sy+16} {sx},{sy}Z" fill="#8FD3FF" stroke="{NAVY}" stroke-width="4" stroke-linejoin="round"/>')
        art.append(f'<ellipse cx="{sx-3}" cy="{sy+20}" rx="3" ry="5" fill="#fff"/>')
    art.append(extra_face)
    art.append('</g>')
    sil.append('</g>')
    st.mascot_art = "".join(art)
    st.mascot_sil = "".join(sil)
    st.mascot_scale = sc


def hand(kind, x, y, rot=0, sc=1.0, flip=False):
    """Teq's mitten hands. Returns (art, sil) in absolute coords."""
    f = -1 if flip else 1
    t = f'translate({x},{y}) rotate({rot}) scale({sc * f},{sc})'
    fill, ink = 'url(#th)', f'stroke="{NAVY}" stroke-width="{INK}" stroke-linejoin="round"'
    if kind == "mitt":   # open palm, thumb to the left
        shapes = ['<ellipse cx="-20" cy="4" rx="10" ry="15" transform="rotate(-35 -20 4)"/>',
                  '<path d="M-20,-8C-22,-30 -8,-38 4,-36C18,-34 24,-24 22,-4C22,18 12,28 0,28C-14,28 -20,16 -20,-8Z"/>']
        lines = [f'<path d="M-6,-36L-6,-22M7,-36L7,-22" stroke="{NAVY}" stroke-width="4" stroke-linecap="round" opacity=".55"/>']
    elif kind == "fist":
        shapes = ['<rect x="-24" y="-20" width="48" height="42" rx="20"/>']
        lines = [f'<path d="M-8,-18L-8,-6M6,-18L6,-6" stroke="{NAVY}" stroke-width="4" stroke-linecap="round" opacity=".55"/>']
    elif kind == "thumb":  # thumbs up
        shapes = ['<rect x="-12" y="-50" width="20" height="40" rx="10"/>',
                  '<rect x="-24" y="-20" width="50" height="42" rx="18"/>']
        lines = [f'<path d="M4,-6L24,-6M4,8L24,8" stroke="{NAVY}" stroke-width="4" stroke-linecap="round" opacity=".55"/>']
    elif kind == "point":  # index finger pointing right
        shapes = ['<rect x="0" y="-22" width="50" height="20" rx="10"/>',
                  '<rect x="-24" y="-20" width="44" height="42" rx="18"/>']
        lines = [f'<path d="M-4,6L18,6" stroke="{NAVY}" stroke-width="4" stroke-linecap="round" opacity=".55"/>']
    elif kind == "peace":  # two fingers up (V)
        shapes = ['<rect x="-18" y="-58" width="18" height="44" rx="9" transform="rotate(-12 -9 -14)"/>',
                  '<rect x="2" y="-58" width="18" height="44" rx="9" transform="rotate(12 11 -14)"/>',
                  '<rect x="-24" y="-20" width="48" height="42" rx="18"/>']
        lines = []
    else:
        raise ValueError(kind)
    art = f'<g transform="{t}">' + "".join(s.replace("/>", f' fill="{fill}" {ink}/>') for s in shapes)
    # re-draw the palm without stroke-overlap seams
    art += "".join(lines) + '</g>'
    sil = f'<g transform="{t}" stroke-width="{OUTLINE/sc:.2f}">' + "".join(shapes) + '</g>'
    return art, sil


def text(st, phrase, y, size=64, color=NAVY, rot=0, x=256, tl=None):
    tla = f' textLength="{tl}" lengthAdjust="spacingAndGlyphs"' if tl else ""
    base = (f'x="{x}" y="{y}" text-anchor="middle" font-family="{FONT}" font-weight="900" '
            f'font-size="{size}"{tla}')
    g = f' transform="rotate({rot} {x} {y})"' if rot else ""
    ow = OUTLINE + 4
    esc = phrase.replace("&", "&amp;")
    st.text.append(
        f'<g{g}>'
        f'<text {base} fill="{NAVY}" stroke="{NAVY}" stroke-width="{ow}" stroke-linejoin="round" opacity=".2" transform="translate(0 7)">{esc}</text>'
        f'<text {base} fill="#fff" stroke="#fff" stroke-width="{ow}" stroke-linejoin="round">{esc}</text>'
        f'<text {base} fill="{color}" stroke="{NAVY}" stroke-width="{3 if color != NAVY else 0}" paint-order="stroke" stroke-linejoin="round">{esc}</text>'
        f'</g>')


def render(st, title, path, vb=512):
    sc = st.mascot_scale
    sil_all = "".join(st.back_sil) + st.mascot_sil + "".join(st.front_sil)
    # stroke width must be given in local units inside scaled groups; use non-scaling-stroke
    sil_attrs = f'stroke-width="{OUTLINE}" stroke-linejoin="round" stroke-linecap="round"'
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {vb} {vb}" width="{vb}" height="{vb}">'
           f'<title>{title}</title>{DEFS}'
           f'<g fill="{NAVY}" stroke="{NAVY}" {sil_attrs} opacity=".2" transform="translate(0 8)">{sil_all}</g>'
           f'<g fill="#fff" stroke="#fff" {sil_attrs}>{sil_all}</g>'
           + "".join(st.back_art) + st.mascot_art + "".join(st.front_art) + "".join(st.text) +
           '</svg>\n')
    with open(path, "w") as fh:
        fh.write(svg)
    return len(svg)
