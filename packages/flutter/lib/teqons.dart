/// Teqons — open-source icons by Teqpace: line, mono and soft 3D, with an optional tile.
library teqons;

import 'package:flutter/widgets.dart';
import 'package:flutter_svg/flutter_svg.dart';

part 'src/icons.g.dart';

enum TeqonStyle {
  line,
  mono,
  soft3d,
  @Deprecated('Use TeqonStyle.line') duotone,
  @Deprecated('Use TeqonStyle.line with tile: true') badge,
}
enum TeqonCorners { round, sharp }

/// `TeqIcon(Teqons.wallet)` (short: `Ti(Teqons.wallet)`) — line by default;
/// `style: TeqonStyle.soft3d, tile: true` for a 3D app-style tile.
class TeqIcon extends StatelessWidget {
  const TeqIcon(
    this.name, {
    super.key,
    this.size = 24,
    this.primary = const Color(0xFF011B33),
    this.secondary = const Color(0xFFBC2229),
    this.style = TeqonStyle.line,
    this.tile = false,
    this.weight = 2,
    this.corners = TeqonCorners.round,
    this.semanticLabel,
  });

  final String name;
  final double size;
  final Color primary;
  final Color secondary;
  final TeqonStyle style;
  final bool tile;
  final double weight; // 1.5 thin, 2 regular, 2.5 bold
  final TeqonCorners corners;
  final String? semanticLabel;

  static List<String> get names => _teqonMarkup.keys.toList(growable: false);

  @override
  Widget build(BuildContext context) {
    final markup = _teqonMarkup[name];
    if (markup == null) return SizedBox.square(dimension: size);
    final svg = renderTeqon(markup,
        primary: primary, secondary: secondary, style: style, tile: tile, weight: weight, corners: corners);
    return SvgPicture.string(svg,
        width: size, height: size, semanticsLabel: semanticLabel, excludeFromSemantics: semanticLabel == null);
  }
}

/// Short form of [TeqIcon]: `Ti(Teqons.wallet, v: TeqonStyle.soft3d, t: true, sz: 40)`.
/// sz size · p primary · s secondary · v style · t tile · w weight · c corners · l label.
class Ti extends TeqIcon {
  const Ti(
    super.name, {
    super.key,
    double sz = 24,
    Color p = const Color(0xFF011B33),
    Color s = const Color(0xFFBC2229),
    TeqonStyle v = TeqonStyle.line,
    bool t = false,
    double w = 2,
    TeqonCorners c = TeqonCorners.round,
    String? l,
  }) : super(size: sz, primary: p, secondary: s, style: v, tile: t, weight: w, corners: c, semanticLabel: l);
}

/// The 0.1 name.
@Deprecated('Use TeqIcon, or the short Ti')
typedef TeqonIcon = TeqIcon;

String _hex(Color c) => '#${(c.toARGB32() & 0xFFFFFF).toRadixString(16).padLeft(6, '0')}';
String _mix(Color a, Color b, double t) => _hex(Color.lerp(a, b, t)!);
const _white = Color(0xFFFFFFFF), _black = Color(0xFF000000);

/// Closed shapes of the primary layer: the body a 3D style fills.
String _bodies(String markup) {
  final i = markup.indexOf('<g stroke="{S}">');
  final primary = i < 0 ? markup : markup.substring(0, i);
  return RegExp(r'<(rect|circle|ellipse)\b[^>]*/>|<path d="[^"]*[zZ]"[^>]*/>')
      .allMatches(primary)
      .map((m) => m[0]!)
      .join()
      .replaceAll(RegExp(r'\s(stroke|stroke-width|fill)="[^"]*"'), '');
}

/// Same look as packages/core/src/render.js. flutter_svg has no SVG filters, so the soft 3D lighting
/// is approximated with a shadow copy below and a thin highlight copy above.
String renderTeqon(String markup,
    {required Color primary,
    required Color secondary,
    TeqonStyle style = TeqonStyle.line,
    bool tile = false,
    double weight = 2,
    TeqonCorners corners = TeqonCorners.round}) {
  // ignore: deprecated_member_use_from_same_package
  if (style == TeqonStyle.badge) tile = true;
  // ignore: deprecated_member_use_from_same_package
  if (style == TeqonStyle.badge || style == TeqonStyle.duotone) style = TeqonStyle.line;
  final cap = corners == TeqonCorners.sharp ? 'butt' : 'round';
  final join = corners == TeqonCorners.sharp ? 'miter' : 'round';
  String strokes(String p, String s, double w, [String extra = '']) {
    final body = markup
        .replaceAll('{P}', p)
        .replaceAll('{S}', s)
        .replaceAllMapped(RegExp(r'\{W:([\d.]+)\}'), (m) => (double.parse(m[1]!) * w / 2).toStringAsFixed(3));
    return '<g fill="none" stroke="$p" stroke-width="$w" stroke-linecap="$cap" stroke-linejoin="$join"$extra>$body</g>';
  }

  String lit(String inner, double w, String shadow) =>
      '<g transform="translate(0 1)" opacity=".28">${strokes(shadow, shadow, w)}</g>$inner'
      '<g transform="translate(-.3 -.4)" opacity=".45">${strokes('#ffffff', '#ffffff', w * .35)}</g>';

  String glyph;
  if (style == TeqonStyle.soft3d) {
    final w = weight * 1.4;
    final body = tile ? '#ffffff' : _mix(secondary, _white, .75);
    final line = tile ? '#ffffff' : _mix(secondary, _white, .15);
    final accent = tile ? _mix(secondary, _white, .25) : _mix(secondary, _black, .12);
    glyph = lit('<g fill="$body" fill-opacity="${tile ? .2 : 1}">${_bodies(markup)}</g>${strokes(line, accent, w)}', w,
        _mix(secondary, _black, .55));
  } else {
    glyph = strokes(_hex(primary), style == TeqonStyle.mono ? _hex(primary) : _hex(secondary), weight);
  }

  const open = '<svg xmlns="http://www.w3.org/2000/svg" viewBox=';
  if (!tile) return '$open"0 0 24 24">$glyph</svg>';
  final r = corners == TeqonCorners.sharp ? 7 : 10;
  final back = style == TeqonStyle.soft3d
      ? '<defs><linearGradient id="t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${_mix(primary, _white, .18)}"/>'
          '<stop offset="1" stop-color="${_mix(primary, _black, .25)}"/></linearGradient></defs>'
          '<rect width="32" height="32" rx="$r" fill="url(#t)"/><rect x=".75" y=".75" width="30.5" height="14" rx="${r - 1}" fill="#fff" fill-opacity=".08"/>'
      : '<rect width="32" height="32" rx="$r" fill="${_mix(secondary, _white, .86)}"/>';
  return '$open"0 0 32 32">$back<g transform="translate(5 5) scale(0.9167)">$glyph</g></svg>';
}
