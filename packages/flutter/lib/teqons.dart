/// Teqons — 2,545 open-source icons by Teqpace in 10 styles: line, mono, solid, duo, duo outline, sticker,
/// two-colour sticker, aurora, frost and gel 3D.
library;

import 'dart:math' as math;

import 'package:flutter/widgets.dart';
import 'package:flutter_svg/flutter_svg.dart';

part 'src/icons.g.dart';

/// The ten looks an icon can have.
enum TeqonStyle {
  /// Two-colour outline (the default).
  line,

  /// One-colour outline.
  mono,

  /// Filled, with a coloured accent.
  solid,

  /// Soft grey body with a coloured accent.
  duo,

  /// Thin lines and one accent on a soft coloured shape.
  duoOutline,

  /// Full-colour sticker: outline, flat colours, white edge, small shadow. Best from 40 pixels up.
  /// Only the outline follows your main colour.
  sticker,

  /// The sticker in your own two colours.
  stickerDuo,

  /// Filled with a three-colour gradient.
  aurora,

  /// Frosted glass over a coloured disc.
  frost,

  /// Glossy 3D.
  gel,

  /// The old name for [gel].
  @Deprecated('Use TeqonStyle.gel')
  soft3d,

  /// The old name for [line].
  @Deprecated('Use TeqonStyle.line')
  duotone,

  /// The old name for [line] on a tile.
  @Deprecated('Use TeqonStyle.line with tile: true')
  badge,
}

/// How the ends and corners of the lines look.
enum TeqonCorners {
  /// Soft and rounded (the default).
  round,

  /// Square and pointed.
  sharp,
}

/// `TeqIcon(Teqons.wallet)` (short: `Ti(Teqons.wallet)`) — line by default;
/// `style: TeqonStyle.gel, tile: true` for a 3D app-style tile.
class TeqIcon extends StatelessWidget {
  /// Draws the icon called [name]. Everything else is optional.
  const TeqIcon(
    this.name, {
    super.key,
    this.size = 24,
    this.primary = _navy,
    this.secondary = _coral,
    this.style = TeqonStyle.line,
    this.tile = false,
    this.weight = 2,
    this.corners = TeqonCorners.round,
    this.semanticLabel,
  });

  /// Which icon to draw, such as `Teqons.wallet` or the plain name `'wallet'`. A name that doesn't exist leaves an empty space.
  final String name;

  /// Width and height. 24 if you leave it out.
  final double size;

  /// The main colour. Dark navy if you leave it out, so choose a light one on dark backgrounds.
  final Color primary;

  /// The second colour, for the small details. Coral if you leave it out.
  final Color secondary;

  /// Which of the ten looks to use. [TeqonStyle.line] if you leave it out.
  final TeqonStyle style;

  /// Puts the icon on a rounded square, like an app icon.
  final bool tile;

  /// 1.5 thin, 2 regular, 2.5 bold.
  final double weight;

  /// Round or sharp corners.
  final TeqonCorners corners;

  /// Words a screen reader says for people who can't see the icon. Leave it out when text beside the icon already says it.
  final String? semanticLabel;

  /// The plain name of every icon, useful for a search page.
  static List<String> get names => _teqonData.keys.toList(growable: false);

  @override
  Widget build(BuildContext context) {
    if (!_teqonData.containsKey(name)) return SizedBox.square(dimension: size);
    final svg = teqonSvg(name,
        primary: primary,
        secondary: secondary,
        style: style,
        tile: tile,
        weight: weight,
        corners: corners);
    return SvgPicture.string(svg,
        width: size,
        height: size,
        semanticsLabel: semanticLabel,
        excludeFromSemantics: semanticLabel == null);
  }
}

/// Short form of [TeqIcon]: `Ti(Teqons.wallet, v: TeqonStyle.gel, t: true, sz: 40)`.
/// sz size · p primary · s secondary · v style · t tile · w weight · c corners · l label.
class Ti extends TeqIcon {
  /// Draws the icon called [name], with one or two letters for each setting.
  const Ti(
    super.name, {
    super.key,
    double sz = 24,
    Color p = _navy,
    Color s = _coral,
    TeqonStyle v = TeqonStyle.line,
    bool t = false,
    double w = 2,
    TeqonCorners c = TeqonCorners.round,
    String? l,
  }) : super(
            size: sz,
            primary: p,
            secondary: s,
            style: v,
            tile: t,
            weight: w,
            corners: c,
            semanticLabel: l);
}

/// The 0.1 name.
@Deprecated('Use TeqIcon, or the short Ti')
typedef TeqonIcon = TeqIcon;

/// One drawing. The fields are explained at the top of packages/core/src/render.js.
class _D {
  const _D(this.b, this.i, this.o,
      {this.l,
      this.lo,
      this.li,
      this.c,
      this.lc,
      this.w,
      this.a,
      this.m = false,
      this.k = false,
      this.t = false,
      this.g = false,
      this.f,
      this.x = 'tohk',
      this.y = 0});
  final String x;
  final int y;
  final String b, i, o;
  final String? l, lo, li, c, lc;
  final double? w, a;
  final bool m, k, t, g;
  final List<double>? f;
}

const _navy = Color(0xFF011B33),
    _coral = Color(0xFFFF7A5C),
    _white = Color(0xFFFFFFFF),
    _black = Color(0xFF000000);
const _strokeWidth = 1.75; // stroke width of the drawings at regular weight

String _hex(Color c) =>
    '#${(c.toARGB32() & 0xFFFFFF).toRadixString(16).padLeft(6, '0')}';
String _mix(Color a, Color b, double t) => _hex(Color.lerp(a, b, t)!);

List<double> _hsl(Color c) {
  final r = c.r, g = c.g, b = c.b;
  final x = math.max(r, math.max(g, b)),
      n = math.min(r, math.min(g, b)),
      d = x - n,
      l = (x + n) / 2;
  if (d == 0) return [0, 0, l];
  final h = x == r
      ? ((g - b) / d + 6) % 6
      : (x == g ? (b - r) / d + 2 : (r - g) / d + 4);
  return [h * 60, d / (1 - (2 * l - 1).abs()), l];
}

/// Moves a shade tuned for Teqpace navy or coral to any other colour, by the same step in hue, saturation and lightness.
/// [lightest] stops a pale shade from fading into a white page. [vivid] below 1 keeps calmer colours lively.
String _tone(Color colour, Color base, int shade,
    [double lightest = 1, double vivid = 1]) {
  final h = _hsl(colour), b = _hsl(base), s = _hsl(Color(0xFF000000 | shade));
  final hue = (h[0] + s[0] - b[0]) % 360;
  final sat = (math.pow(h[1], vivid) * (s[1] / b[1])).clamp(0.0, 1.0),
      l = (s[2] + (h[2] - b[2]) * .4).clamp(0.0, lightest);
  int f(int n) {
    final k = (n + hue / 30) % 12;
    return (255 *
            (l -
                sat *
                    math.min(l, 1 - l) *
                    math.max(-1, math.min(math.min(k - 3, 9 - k), 1))))
        .round()
        .clamp(0, 255);
  }

  return _hex(Color.fromARGB(255, f(0), f(8), f(4)));
}

// Sticker colours. 'n' is the outline colour (primary).
const _pal = {
  'r': '#E23A41',
  'o': '#FF8A1F',
  'y': '#FFB81C',
  'g': '#34A866',
  't': '#1E9FC2',
  'b': '#3B7BEA',
  'v': '#7B61E0',
  'p': '#F0588F',
  'w': '#C07A3E',
  'c': '#FFF0C7',
  'k': '#BFE0F5',
  's': '#B4C3D3',
  'h': '#ffffff',
  'd': '#4A5F78'
};
// Soft shapes behind duo outline.
const _tints = {
  'p': '#FCE1EA',
  'o': '#FFE8D1',
  'y': '#FFF3C4',
  'g': '#DDF3E6',
  'k': '#DCEEF6',
  'v': '#EDE6F7'
};
const _blob =
    'M12 -.9C18.500 -1.300 24.300 3.900 24.900 11.500C25.300 18.800 19.500 24.500 12 24.900C4.800 25.200 -.6 19.500 -.9 12.300C-1.100 4.800 4.800 -.6 12 -.9Z';

String _n(num v) => v.toStringAsFixed(3).replaceFirst(RegExp(r'\.?0+$'), '');

const _all = 'x="-1" y="-1" width="26" height="26"';
const _diagonal = 'x1="4" y1="2" x2="20" y2="22"';

/// The SVG of an icon. Same look as packages/core/src/render.js: change both together.
/// Soft shadows and glass use SVG blur, which flutter_svg draws from 2.6 (Flutter 3.44); before that they are crisp.
String teqonSvg(String name,
    {Color primary = _navy,
    Color secondary = _coral,
    TeqonStyle style = TeqonStyle.line,
    bool tile = false,
    double weight = 2,
    TeqonCorners corners = TeqonCorners.round}) {
  final d = _teqonData[name];
  if (d == null) throw ArgumentError.value(name, 'name', 'Unknown Teqon');
  // ignore_for_file: deprecated_member_use_from_same_package
  if (style == TeqonStyle.badge) tile = true;
  if (style == TeqonStyle.badge || style == TeqonStyle.duotone) {
    style = TeqonStyle.line;
  }
  if (style == TeqonStyle.soft3d) style = TeqonStyle.gel;

  final k = (weight > 0 ? weight : 2) / 2;
  final sharp = corners == TeqonCorners.sharp;
  final ends = sharp
      ? 'stroke-linecap="square" stroke-linejoin="miter"'
      : 'stroke-linecap="round" stroke-linejoin="round"';
  final P = _hex(primary), S = _hex(secondary);
  String p(int shade) => _tone(primary, _navy, shade);
  String s(int shade) => _tone(secondary, _coral, shade, 1, .65);

  String grad(String id, List<(double, String, double)> stops,
          [String v = _diagonal]) =>
      '<linearGradient id="$id" gradientUnits="userSpaceOnUse" $v>'
      '${stops.map((x) => '<stop offset="${x.$1}" stop-color="${x.$2}" stop-opacity="${x.$3}"/>').join()}</linearGradient>';
  // flutter_svg needs the black ground: without it the mask's outer edge is jagged.
  String mask(String id, String inner) =>
      '<mask id="$id" maskUnits="userSpaceOnUse" $_all><rect $_all fill="#000000"/>$inner</mask>';
  String blur(String id, double sigma) =>
      '<filter id="$id"><feGaussianBlur stdDeviation="$sigma"/></filter>';
  String paint(String fill, String m) =>
      '<rect $_all fill="$fill" mask="url(#$m)"/>';

  String scaled(String m) => k == 1
      ? m
      : m.replaceAllMapped(RegExp(r'stroke-width="([\d.]+)"'),
          (x) => 'stroke-width="${_n(double.parse(x[1]!) * k)}"');
  String ln(String m, String c, [double w = _strokeWidth]) => m.isEmpty
      ? ''
      : '<g fill="none" stroke="$c" stroke-width="${_n(w * k)}" $ends>'
          '${scaled(m).replaceAll(RegExp(r'data-solid="\d"'), 'fill="$c"')}</g>';
  final aw = d.a ?? (d.t ? d.w ?? 2.1 : _strokeWidth);
  String shape(String c, double w) => d.w != null
      ? '<path d="${d.l}" fill="none" stroke="$c" stroke-width="${_n(d.w! * k + w - _strokeWidth)}" $ends/>'
      : '<path d="${d.b}" fill="$c" stroke="$c" stroke-width="${_n(w)}" stroke-linejoin="${sharp ? 'miter' : 'round'}"/>';
  final cut = d.c ?? '';
  String body([String extra = '']) =>
      mask('m', shape('#ffffff', _strokeWidth) + cut + extra);
  String outer(String c) => ln(d.o, c, aw);
  String inner([String c = '#ffffff']) => d.m && d.i.isNotEmpty
      ? '<g mask="url(#m)">${ln(d.i, c)}</g>'
      : ln(d.i, c);
  String stack(String under, String over, String top) =>
      d.k ? over + under + top : under + top + over;
  // A soft shadow is a blurred copy underneath.
  String shadow(String art, double dy, double opacity, String filter) =>
      '<g opacity="$opacity"><g transform="translate(0 $dy)"><g filter="url(#$filter)">$art</g></g></g>';

  var defs = '', art = '';
  final aurora = [
    (0.0, s(0xFF6F55), 1.0),
    (.5, s(0x8B5CF6), 1.0),
    (1.0, s(0x22B8FF), 1.0)
  ];
  final accent =
      tile ? [(0.0, p(0xE3EEFA), 1.0), (1.0, p(0x8FB4DC), 1.0)] : null;
  if (style == TeqonStyle.line || style == TeqonStyle.mono) {
    final ac = style == TeqonStyle.mono ? P : S, cuts = d.m && cut.isNotEmpty;
    final main =
        '<path d="${d.l ?? d.b}" fill="none" stroke="$P" stroke-width="${_n(_strokeWidth * k)}" $ends${cuts ? ' mask="url(#m)"' : ''}/>';
    final acc = ln((d.lo ?? d.o).replaceAll('data-solid="1"', ''), ac),
        det = ln(d.li ?? d.i, ac);
    if (cuts) defs = mask('m', '<rect $_all fill="#ffffff"/>${d.lc ?? cut}');
    final inside = cuts && det.isNotEmpty ? '<g mask="url(#m)">$det</g>' : det;
    art = d.k ? acc + main + det : main + inside + acc;
  } else if (style == TeqonStyle.solid) {
    defs = body();
    art = stack(paint(P, 'm'), outer(S), inner());
  } else if (style == TeqonStyle.duo) {
    defs = body();
    art = stack(
        paint(_tone(primary, _navy, 0xC9D3E0, .834), 'm'), outer(S), inner(S));
  } else if (style == TeqonStyle.duoOutline ||
      style == TeqonStyle.sticker ||
      style == TeqonStyle.stickerDuo) {
    final full = style == TeqonStyle.sticker, tint = _tints[d.x[3]]!;
    String pick(String c) => _pal[c] ?? P;
    // grow (or shrink) every stroke in a piece of markup by g, whatever the weight
    String part(String m, String c, double g) => ln(
        m.replaceAll(RegExp(r' ?opacity="[^"]*"'), '').replaceAllMapped(
            RegExp(r'stroke-width="([\d.]+)"'),
            (x) => 'stroke-width="${_n(double.parse(x[1]!) + g / k)}"'),
        c,
        aw + g / k);
    String round(String c, double g) => d.w != null
        ? '<path d="${d.l}" fill="none" stroke="$c" stroke-width="${_n(d.w! * k + g)}" $ends/>'
        : '<path d="${d.b}" fill="$c" stroke="$c" stroke-width="${_n(_strokeWidth + g)}" $ends/>';
    if (style == TeqonStyle.duoOutline) {
      final cuts = d.m && cut.isNotEmpty;
      final solids = d.o
          .replaceAll(RegExp(r'<(path|circle)(?![^>]*data-solid)[^>]*/>'), '');
      if (cuts) defs = mask('m', '<rect $_all fill="#ffffff"/>${d.lc ?? cut}');
      final main =
          '<g${cuts ? ' mask="url(#m)"' : ''}>${d.b.isNotEmpty && d.w == null ? '<path d="${d.b}" fill="$tint"/>' : ''}'
          '<path d="${d.l ?? d.b}" fill="none" stroke="$P" stroke-width="${_n(1.55 * k)}" $ends/></g>';
      final acc = (solids.contains('data-solid') ? part(solids, P, 0) : '') +
          part(d.o, S, -.3)
              .replaceAll(' fill="$S"', ' fill="$S" stroke="none"');
      final det = ln(d.li ?? d.i, P, 1.5);
      art =
          '${tile ? '' : '<path d="$_blob" fill="$tint"/>'}<g transform="translate(12 12) scale(${tile ? 1 : .8}) translate(-12 -12)">'
          '${stack(main, acc, cuts && det.isNotEmpty ? '<g mask="url(#m)">$det</g>' : det)}</g>';
    } else {
      final line = 1.5 * k, rim = line + 2.5, at = d.x.length > 4 ? d.y : 0;
      String sil(String c) => round(c, rim) + part(d.o, c, rim);
      String piece(String m, String c) => part(m, P, line) + part(m, c, -.1);
      final acc = full
          ? (at > 0 ? piece(d.o.substring(0, at), pick(d.x[1])) : '') +
              piece(d.o.substring(at), pick(d.x[d.x.length > 4 ? 4 : 1]))
          : piece(d.o, s(0xFF7A5C));
      defs = mask('m',
          '${round('#ffffff', -.1)}<g transform="translate(-1.1 -1.3)">${round('#000000', -.1)}</g>');
      final main =
          '${round(P, line)}${round(full ? pick(d.x[0]) : p(0xDCE6F1), -.1)}<g opacity=".16">${paint(P, 'm')}</g>';
      final crack = cut.isNotEmpty && d.o.isEmpty
          ? '<g mask="url(#c)">${cut.replaceAll('#000', P)}</g>'
          : '';
      if (crack.isNotEmpty) defs += mask('c', round('#ffffff', 0));
      art =
          '<g transform="translate(12 12) scale(${tile ? .98 : .81}) rotate(-5) translate(-12 -12)">'
          '<g transform="translate(.7 1.1)"><g opacity=".18">${sil(P)}</g></g>${sil('#ffffff')}'
          '${stack(main, acc, ln(d.i, full ? pick(d.x[2]) : P) + crack)}</g>';
    }
  } else if (style == TeqonStyle.aurora) {
    final u = tile ? '#ffffff' : 'url(#g)';
    defs = body(d.t && !d.g
            ? ln(d.o, '#000000', aw + (d.w != null ? 1.5 : .8))
            : '') +
        (tile ? '' : grad('g', aurora));
    art = stack(paint(u, 'm'), outer(u), inner(tile ? s(0x8B5CF6) : '#ffffff'));
  } else if (style == TeqonStyle.frost) {
    final deep = p(0x2E5C92),
        warm = grad('b', [(0, s(0xFF9A82), 1), (1, s(0xF5623F), 1)]);
    if (d.t) {
      defs = body() +
          mask('r',
              '<rect $_all fill="#ffffff"/>${shape('#000000', _strokeWidth - .55)}') +
          warm +
          grad('g', [(0, p(0xA9C8EA), .8), (1, deep, .88)]) +
          grad('h', [(0, '#ffffff', .85), (1, '#ffffff', .1)]);
      art =
          '<g mask="url(#m)"><rect $_all fill="url(#g)"/>${paint('url(#h)', 'r')}</g><g opacity=".88">${outer('url(#b)')}</g>';
    } else {
      final f = d.f ?? const [17.2, 7.0, 5.9], acc = outer(deep);
      final disc =
          '<circle cx="${f[0]}" cy="${f[1]}" r="${f[2]}" fill="url(#b)"/>';
      defs = body() +
          mask(
              'e',
              shape('#ffffff', _strokeWidth) +
                  cut +
                  shape('#000000', _strokeWidth - 1.1)) +
          warm +
          grad('g', [(0, p(0x8FB4DC), .62), (1, deep, .78)]) +
          grad('w', [(0, '#ffffff', .9), (1, '#ffffff', .15)]) +
          blur('s', 1.5);
      art =
          '$disc${d.k ? acc : ''}<g mask="url(#m)"><rect $_all fill="${p(0xEAF1F9)}"/><g filter="url(#s)">$disc</g>'
          '<rect $_all fill="url(#g)"/></g>${paint('url(#w)', 'e')}${inner()}${d.k ? '' : acc}';
    }
  } else if (d.t) {
    // gel, thin sign
    final q = d.w != null ? 1.25 : 1.0,
        ow = d.w != null ? aw : 2.3,
        dark = p(0x0B1526);
    defs = body() +
        grad('g',
            [(0, s(0xFF9E85), 1), (.5, s(0xFF7253), 1), (1, s(0xD9482A), 1)]) +
        grad('n', accent ?? [(0, p(0x3F74AE), 1), (1, p(0x0B2C50), 1)]) +
        blur('s', .6) +
        blur('b', .28);
    art =
        '${shadow(shape(dark, _strokeWidth), .7, .35, 's')}${paint('url(#g)', 'm')}'
        '<g mask="url(#m)"><g filter="url(#b)"><g transform="translate(${_n(-.45 * q)} ${_n(-.45 * q)})">'
        '<path d="${d.l}" fill="none" stroke="#ffffff" stroke-opacity=".75" stroke-width="${_n(.7 * q * k)}" $ends/></g></g></g>'
        '${shadow(ln(d.o, dark, ow), .7, .35, 's')}${ln(d.o, 'url(#n)', ow)}'
        '<g opacity=".5"><g transform="translate(${d.w != null ? -.4 : 0} -.5)"><g filter="url(#b)">${ln(d.o, '#ffffff', .5 * q)}</g></g></g>';
  } else {
    // gel
    String edge(String c, double w, String at) =>
        '<g filter="url(#b)"><g transform="translate($at)"><path d="${d.b}" fill="none" stroke="$c" stroke-width="$w" stroke-linejoin="round"/></g></g>';
    final acc = outer('url(#n)'), dark = s(0x86240F);
    defs = body() +
        grad('g',
            [(0, s(0xFFB7A3), 1), (.45, s(0xFF7253), 1), (1, s(0xDB4B2B), 1)]) +
        grad('n', accent ?? [(0, p(0x5E8FC4), 1), (1, p(0x0B2C50), 1)]) +
        grad('h', [(0, '#ffffff', .8), (1, '#ffffff', 0)],
            'x1="12" y1="3" x2="12" y2="14"') +
        blur('b', .65) +
        blur('s', 1) +
        blur('d', .35) +
        (cut.isEmpty ? '' : mask('k', '<rect $_all fill="#ffffff"/>$cut'));
    art =
        '${d.k ? acc : ''}<g${cut.isEmpty ? '' : ' mask="url(#k)"'}>${shadow(shape(s(0xDB4B2B), _strokeWidth), 1.2, .38, 's')}${paint('url(#g)', 'm')}</g>'
        '<g mask="url(#m)"><g opacity=".533">${edge(dark, 2.6, '-.3 -.8')}</g>${edge('url(#h)', 2.4, '.3 .7')}</g>'
        '${d.i.isEmpty ? '' : shadow(inner(dark), .5, .55, 'd') + inner()}${d.k ? '' : acc}';
  }

  const open = '<svg xmlns="http://www.w3.org/2000/svg" viewBox=';
  if (!tile) return '$open"-1 -1 26 26"><defs>$defs</defs>$art</svg>';
  final rx = sharp ? 7 : 10,
      back = '<rect width="32" height="32" rx="$rx" fill="';
  const corner = 'x1="2" y1="0" x2="30" y2="32"';
  final sheen =
      '<rect x=".75" y=".75" width="30.5" height="14" rx="${rx - 1}" fill="#ffffff" fill-opacity=".1"/>';
  var ground =
      '$back${style == TeqonStyle.duoOutline || style == TeqonStyle.sticker ? _tints[d.x[3]]! : _mix(secondary, _white, .86)}"/>';
  if (style == TeqonStyle.aurora || style == TeqonStyle.gel) {
    defs += grad(
        't',
        style == TeqonStyle.aurora
            ? aurora
            : [
                (0, _mix(primary, _white, .18), 1),
                (1, _mix(primary, _black, .25), 1)
              ],
        corner);
    ground = '${back}url(#t)"/>$sheen';
  }
  return '$open"0 0 32 32"><defs>$defs</defs>$ground<g transform="translate(5 5) scale(.9167)">$art</g></svg>';
}
