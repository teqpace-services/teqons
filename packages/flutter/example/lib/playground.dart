// Pick an icon, then change how it looks. The line of code at the bottom of the ring always matches what you see.
import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:teqons/teqons.dart';

import 'look.dart';

const styleNames = {
  TeqonStyle.line: 'Line',
  TeqonStyle.mono: 'Mono',
  TeqonStyle.solid: 'Solid',
  TeqonStyle.duo: 'Duo',
  TeqonStyle.duoOutline: 'Duo outline',
  TeqonStyle.sticker: 'Sticker',
  TeqonStyle.stickerDuo: 'Sticker duo',
  TeqonStyle.aurora: 'Aurora',
  TeqonStyle.frost: 'Frost',
  TeqonStyle.gel: 'Gel 3D',
};

// The first pair is what you get when you choose no colours.
const colourPairs = [
  (Color(0xFF011B33), Color(0xFFFF7A5C)),
  (Color(0xFF5B3DF0), Color(0xFF22C1E8)),
  (Color(0xFF0B6E4F), Color(0xFFF5A623)),
  (Color(0xFF0A4DA2), Color(0xFFFFB020)),
  (Color(0xFFB4371F), Color(0xFFFFB020)),
];

class Playground extends StatefulWidget {
  const Playground({super.key});

  @override
  State<Playground> createState() => _PlaygroundState();
}

class _PlaygroundState extends State<Playground> {
  final all = TeqIcon.names;
  final scroll = ScrollController();

  String icon = Teqons.wallet;
  TeqonStyle style = TeqonStyle.gel;
  Color main = colourPairs.first.$1, accent = colourPairs.first.$2;
  double weight = 2;
  bool tile = false;
  String search = '';

  @override
  void dispose() {
    scroll.dispose();
    super.dispose();
  }

  List<String> get found {
    final words = search
        .toLowerCase()
        .split(RegExp(r'[\s-]+'))
        .where((w) => w.isNotEmpty);
    return all.where((name) => words.every(name.contains)).toList();
  }

  /// 'arrow-right' is written Teqons.arrowRight in code.
  static String codeName(String name) {
    final parts = name.split('-');
    return 'Teqons.${parts.first}${parts.skip(1).map((p) => p[0].toUpperCase() + p.substring(1)).join()}';
  }

  /// Only says what differs from the normal look, the way you would write it yourself.
  String get code {
    String colour(Color c) =>
        'Color(0x${c.toARGB32().toRadixString(16).toUpperCase().padLeft(8, '0')})';
    final (normalMain, normalAccent) = colourPairs.first;
    return [
      'TeqIcon(${codeName(icon)}',
      if (style != TeqonStyle.line) 'style: TeqonStyle.${style.name}',
      if (main != normalMain) 'primary: ${colour(main)}',
      if (accent != normalAccent) 'secondary: ${colour(accent)}',
      if (weight != 2) 'weight: $weight',
      if (tile) 'tile: true',
      'size: 48)',
    ].join(', ');
  }

  void copyCode() {
    Clipboard.setData(ClipboardData(text: code));
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(const SnackBar(
          content: Text('Code copied. Paste it into your app.')));
  }

  void pickIcon(String name) {
    setState(() => icon = name);
    if (scroll.hasClients) {
      scroll.animateTo(0,
          duration: const Duration(milliseconds: 450),
          curve: Curves.easeOutCubic);
    }
  }

  @override
  Widget build(BuildContext context) => SafeArea(
        bottom: false,
        child: LayoutBuilder(builder: (context, box) {
          // Wide screens keep the ring in view beside the icons; phones stack them.
          if (box.maxWidth < 900) {
            return CustomScrollView(controller: scroll, slivers: [
              SliverPadding(
                  padding: const EdgeInsets.fromLTRB(20, 20, 20, 0),
                  sliver: SliverToBoxAdapter(child: studio())),
              ...library(),
            ]);
          }
          return Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
            SizedBox(
                width: 460,
                child: SingleChildScrollView(
                    padding: const EdgeInsets.all(32), child: studio())),
            Expanded(child: CustomScrollView(slivers: library())),
          ]);
        }),
      );

  Widget studio() =>
      Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text('One icon,\nten looks.', style: headline.copyWith(fontSize: 38)),
        const SizedBox(height: 8),
        const Text('Tap a style on the ring to try it.',
            style: TextStyle(fontSize: 16, color: quiet)),
        const SizedBox(height: 8),
        Center(
            child: StyleRing(
                icon: icon,
                style: style,
                main: main,
                accent: accent,
                weight: weight,
                tile: tile,
                onPick: (s) => setState(() => style = s))),
        const SizedBox(height: 16),
        Wrap(
            spacing: 10,
            runSpacing: 12,
            crossAxisAlignment: WrapCrossAlignment.center,
            children: [
              Row(mainAxisSize: MainAxisSize.min, children: [
                for (final (i, (a, b)) in colourPairs.indexed)
                  ColourDot(a, b,
                      on: a == main,
                      label: 'Colour pair ${i + 1}',
                      onTap: () => setState(() {
                            main = a;
                            accent = b;
                          })),
              ]),
              Choice(
                  options: {1.5: 'Thin', 2.0: 'Regular', 2.5: 'Bold'},
                  value: weight,
                  onPick: (w) => setState(() => weight = w)),
              Choice(
                  options: const {false: 'No tile', true: 'Tile'},
                  value: tile,
                  onPick: (t) => setState(() => tile = t)),
            ]),
        const SizedBox(height: 16),
        Material(
          color: ink,
          borderRadius: BorderRadius.circular(18),
          child: InkWell(
            borderRadius: BorderRadius.circular(18),
            onTap: copyCode,
            child: Padding(
              padding: const EdgeInsets.fromLTRB(18, 16, 16, 16),
              child: Row(children: [
                Expanded(
                    child: Text(code,
                        style: const TextStyle(
                            fontFamily: 'monospace',
                            fontSize: 13.5,
                            height: 1.5,
                            color: Color(0xFFDCE6F5)))),
                const SizedBox(width: 12),
                const Ti(Teqons.copy,
                    p: Colors.white, s: sky, l: 'Copy the code'),
              ]),
            ),
          ),
        ),
      ]);

  List<Widget> library() {
    final names = found;
    return [
      SliverPadding(
        padding: const EdgeInsets.fromLTRB(20, 28, 20, 12),
        sliver: SliverToBoxAdapter(
          child: TextField(
            onChanged: (text) => setState(() => search = text),
            decoration: InputDecoration(
              hintText: 'Search ${all.length} icons, like "cart"',
              hintStyle: const TextStyle(color: quiet),
              prefixIcon: const Center(
                  widthFactor: 1,
                  child: Padding(
                      padding: EdgeInsets.only(left: 16, right: 10),
                      child: Ti(Teqons.search, sz: 22))),
              suffixText: search.isEmpty ? null : '${names.length} found',
              filled: true,
              fillColor: Colors.white,
              border: OutlineInputBorder(
                  borderRadius: BorderRadius.circular(18),
                  borderSide: BorderSide.none),
            ),
          ),
        ),
      ),
      if (names.isEmpty)
        SliverPadding(
          padding: const EdgeInsets.all(32),
          sliver: SliverToBoxAdapter(
            child: Column(children: [
              const Ti(Teqons.search,
                  v: TeqonStyle.frost, p: violet, s: coral, sz: 72),
              const SizedBox(height: 12),
              Text('Nothing called "$search" yet. Try a simpler word.',
                  textAlign: TextAlign.center,
                  style: const TextStyle(fontSize: 16, color: quiet)),
            ]),
          ),
        )
      else
        SliverPadding(
          padding: const EdgeInsets.fromLTRB(16, 0, 16, 32),
          sliver: SliverGrid.builder(
            gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(
                maxCrossAxisExtent: 76),
            itemCount: names.length,
            itemBuilder: (context, i) {
              final name = names[i], on = name == icon;
              return Tooltip(
                message: name,
                child: InkWell(
                  borderRadius: BorderRadius.circular(20),
                  onTap: () => pickIcon(name),
                  child: AnimatedContainer(
                    duration: const Duration(milliseconds: 200),
                    margin: const EdgeInsets.all(4),
                    alignment: Alignment.center,
                    decoration: BoxDecoration(
                        color: Colors.white.withValues(alpha: on ? 1 : 0),
                        borderRadius: BorderRadius.circular(18)),
                    child: TeqIcon(name,
                        size: 34,
                        style: style,
                        primary: main,
                        secondary: accent,
                        weight: weight,
                        tile: tile,
                        semanticLabel: name),
                  ),
                ),
              );
            },
          ),
        ),
    ];
  }
}

class ColourDot extends StatelessWidget {
  const ColourDot(this.main, this.accent,
      {super.key, required this.on, required this.label, required this.onTap});
  final Color main, accent;
  final bool on;
  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => Semantics(
        button: true,
        selected: on,
        label: label,
        child: GestureDetector(
          behavior: HitTestBehavior.opaque,
          onTap: onTap,
          child: SizedBox.square(
            dimension: 46,
            child: Center(
              child: AnimatedContainer(
                duration: const Duration(milliseconds: 200),
                width: on ? 38 : 30,
                height: on ? 38 : 30,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  gradient: LinearGradient(
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                      colors: [main, main, accent, accent],
                      stops: const [0, .5, .5, 1]),
                  border: Border.all(color: Colors.white, width: 3),
                  boxShadow: [
                    BoxShadow(
                        color: main.withValues(alpha: on ? .35 : .15),
                        blurRadius: 10,
                        offset: const Offset(0, 4))
                  ],
                ),
              ),
            ),
          ),
        ),
      );
}

/// The chosen icon, with its ten styles around it. The ring turns to bring the chosen style to the top.
class StyleRing extends StatefulWidget {
  const StyleRing(
      {super.key,
      required this.icon,
      required this.style,
      required this.main,
      required this.accent,
      required this.weight,
      required this.tile,
      required this.onPick});
  final String icon;
  final TeqonStyle style;
  final Color main, accent;
  final double weight;
  final bool tile;
  final ValueChanged<TeqonStyle> onPick;

  @override
  State<StyleRing> createState() => _StyleRingState();
}

class _StyleRingState extends State<StyleRing> {
  static final styles = styleNames.keys.toList();
  late double turn = -styles.indexOf(widget.style) / styles.length;

  @override
  void didUpdateWidget(StyleRing old) {
    super.didUpdateWidget(old);
    if (old.style != widget.style) {
      final goal = -styles.indexOf(widget.style) / styles.length;
      turn += (goal - turn + .5) % 1 - .5; // the short way round
    }
  }

  TeqIcon drawing(TeqonStyle style, double size) => TeqIcon(widget.icon,
      style: style,
      size: size,
      primary: widget.main,
      secondary: widget.accent,
      weight: widget.weight,
      tile: widget.tile);

  @override
  Widget build(BuildContext context) => ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 380),
        child: AspectRatio(
          aspectRatio: 1,
          child: LayoutBuilder(builder: (context, box) {
            final side = box.maxWidth, radius = side / 2 - 32;
            final still = MediaQuery.disableAnimationsOf(context);
            return TweenAnimationBuilder(
              tween: Tween(end: turn),
              duration:
                  still ? Duration.zero : const Duration(milliseconds: 600),
              curve: Curves.easeOutCubic,
              builder: (context, now, middle) => Stack(children: [
                Positioned.fill(
                    child: CustomPaint(
                        painter:
                            _RingPainter(radius, widget.main, widget.accent))),
                Center(child: middle),
                for (final (i, style) in styles.indexed)
                  Positioned(
                    left: side / 2 +
                        radius *
                            math.sin((i / styles.length + now) * 2 * math.pi) -
                        28,
                    top: side / 2 -
                        radius *
                            math.cos((i / styles.length + now) * 2 * math.pi) -
                        28,
                    child: planet(style),
                  ),
              ]),
              child: Column(mainAxisSize: MainAxisSize.min, children: [
                AnimatedSwitcher(
                  duration:
                      still ? Duration.zero : const Duration(milliseconds: 280),
                  transitionBuilder: (child, a) => FadeTransition(
                      opacity: a,
                      child: ScaleTransition(
                          scale: Tween(begin: .85, end: 1.0).animate(a),
                          child: child)),
                  child: KeyedSubtree(
                      key: ValueKey((
                        widget.icon,
                        widget.style,
                        widget.main,
                        widget.weight,
                        widget.tile
                      )),
                      child: drawing(widget.style, side * .34)),
                ),
                const SizedBox(height: 10),
                Text(styleNames[widget.style]!,
                    style: headline.copyWith(fontSize: 22)),
                Text(widget.icon,
                    style: const TextStyle(fontSize: 14, color: quiet)),
              ]),
            );
          }),
        ),
      );

  Widget planet(TeqonStyle style) {
    final on = style == widget.style;
    return Tooltip(
      message: styleNames[style]!,
      child: Semantics(
        button: true,
        selected: on,
        label: styleNames[style],
        child: GestureDetector(
          onTap: () => widget.onPick(style),
          child: AnimatedContainer(
            duration: const Duration(milliseconds: 250),
            width: 56,
            height: 56,
            alignment: Alignment.center,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: Colors.white,
              border: Border.all(
                  color: on ? widget.accent : Colors.white, width: 2.5),
              boxShadow: [
                BoxShadow(
                    color: widget.main.withValues(alpha: on ? .22 : .10),
                    blurRadius: on ? 18 : 12,
                    offset: const Offset(0, 6))
              ],
            ),
            child: drawing(style, 30),
          ),
        ),
      ),
    );
  }
}

class _RingPainter extends CustomPainter {
  _RingPainter(this.radius, this.main, this.accent);
  final double radius;
  final Color main, accent;

  @override
  void paint(Canvas canvas, Size size) {
    final middle = size.center(Offset.zero);
    canvas.drawCircle(
        middle,
        radius,
        Paint()
          ..shader = RadialGradient(colors: [
            Colors.white.withValues(alpha: .95),
            Colors.white.withValues(alpha: 0)
          ]).createShader(Rect.fromCircle(center: middle, radius: radius)));
    // A dotted path through the ten styles, shaded from one of your colours to the other.
    const dots = 90;
    for (var i = 0; i < dots; i++) {
      final angle = i / dots * 2 * math.pi;
      canvas.drawCircle(
          middle + Offset(math.sin(angle), -math.cos(angle)) * radius,
          1.6,
          Paint()
            ..color = Color.lerp(accent, main, (math.cos(angle) + 1) / 2)!
                .withValues(alpha: .45));
    }
  }

  @override
  bool shouldRepaint(_RingPainter old) =>
      old.radius != radius || old.main != main || old.accent != accent;
}
