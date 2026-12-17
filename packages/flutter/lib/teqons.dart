/// Teqons — open-source duotone icons by Teqpace.
library teqons;

import 'package:flutter/widgets.dart';
import 'package:flutter_svg/flutter_svg.dart';

part 'src/icons.g.dart';

enum TeqonStyle { duotone, mono, badge, soft3d }
enum TeqonCorners { round, sharp }

/// `TeqonIcon(Teqons.wallet, style: TeqonStyle.soft3d)`
class TeqonIcon extends StatelessWidget {
  const TeqonIcon(
    this.name, {
    super.key,
    this.size = 24,
    this.primary = const Color(0xFF011B33),
    this.secondary = const Color(0xFFBC2229),
    this.style = TeqonStyle.duotone,
    this.weight = 2,
    this.corners = TeqonCorners.round,
    this.semanticLabel,
  });

  final String name;
  final double size;
  final Color primary;
  final Color secondary;
  final TeqonStyle style;
  final double weight; // 1.5 thin, 2 regular, 2.5 bold
  final TeqonCorners corners;
  final String? semanticLabel;

  static List<String> get names => _teqonMarkup.keys.toList(growable: false);

  @override
  Widget build(BuildContext context) {
    final markup = _teqonMarkup[name];
    if (markup == null) return SizedBox.square(dimension: size);
    final svg = renderTeqon(markup,
        primary: primary, secondary: secondary, style: style, weight: weight, corners: corners);
    return SvgPicture.string(svg,
        width: size, height: size, semanticsLabel: semanticLabel, excludeFromSemantics: semanticLabel == null);
  }
}

String _hex(Color c) => '#${(c.toARGB32() & 0xFFFFFF).toRadixString(16).padLeft(6, '0')}';
Color _mix(Color a, Color b, double t) => Color.lerp(a, b, t)!;

/// Same algorithm as packages/core/src/render.js — keep the two in step.
String renderTeqon(String markup,
    {required Color primary,
    required Color secondary,
    TeqonStyle style = TeqonStyle.duotone,
    double weight = 2,
    TeqonCorners corners = TeqonCorners.round}) {
  final cap = corners == TeqonCorners.sharp ? 'butt' : 'round';
  final join = corners == TeqonCorners.sharp ? 'miter' : 'round';
  String body(String p, String s) => markup
      .replaceAll('{P}', p)
      .replaceAll('{S}', s)
      .replaceAllMapped(RegExp(r'\{W:([\d.]+)\}'),
          (m) => (double.parse(m[1]!) * weight / 2).toStringAsFixed(3));
  String g(String p, String s) =>
      '<g fill="none" stroke="$p" stroke-width="$weight" stroke-linecap="$cap" stroke-linejoin="$join">${body(p, s)}</g>';
  const open = '<svg xmlns="http://www.w3.org/2000/svg" viewBox=';
  final r = corners == TeqonCorners.sharp ? 7 : 16;
  switch (style) {
    case TeqonStyle.duotone:
    case TeqonStyle.mono:
      final s = style == TeqonStyle.mono ? _hex(primary) : _hex(secondary);
      return '$open"0 0 24 24">${g(_hex(primary), s)}</svg>';
    case TeqonStyle.badge:
      final tile = _hex(_mix(secondary, const Color(0xFFFFFFFF), .86));
      return '$open"0 0 32 32"><rect width="32" height="32" rx="$r" fill="$tile"/>'
          '<g transform="translate(5 5) scale(0.9167)">${g(_hex(primary), _hex(secondary))}</g></svg>';
    case TeqonStyle.soft3d:
      // flutter_svg has no filter support, so the shadow is a blurred-looking offset tile.
      final top = _hex(_mix(secondary, const Color(0xFFFFFFFF), .25));
      final bottom = _hex(_mix(secondary, const Color(0xFF000000), .25));
      final accent = _hex(_mix(secondary, const Color(0xFFFFFFFF), .72));
      return '$open"-2 -2 36 38"><defs>'
          '<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="$top"/><stop offset="1" stop-color="$bottom"/></linearGradient>'
          '<linearGradient id="h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'
          '</defs><rect y="1.8" width="32" height="32" rx="$r" fill="$bottom" fill-opacity=".35"/>'
          '<rect width="32" height="32" rx="$r" fill="url(#g)"/><rect x="1.5" y="1" width="29" height="14" rx="${r - 2 < 5 ? 5 : r - 2}" fill="url(#h)"/>'
          '<g transform="translate(5 5) scale(0.9167)">${g('#ffffff', accent)}</g></svg>';
  }
}
