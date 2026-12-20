// Colours and small shared parts of the example app. Nothing here is needed to use Teqons.
import 'package:flutter/material.dart';

const ground = Color(0xFFF5F7FB),
    ink = Color(0xFF0B1526),
    quiet = Color(0xFF5F6E84);
const violet = Color(0xFF6A4DF5),
    coral = Color(0xFFFF7A5C),
    sky = Color(0xFF38B6FF);

const headline = TextStyle(
    fontFamily: 'Bricolage',
    fontWeight: FontWeight.w800,
    color: ink,
    height: 1.05,
    letterSpacing: -.6);

/// Three soft lights behind the page.
class Glow extends StatelessWidget {
  const Glow({super.key, required this.child});
  final Widget child;

  @override
  Widget build(BuildContext context) =>
      CustomPaint(painter: _GlowPainter(), child: child);
}

class _GlowPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    void light(Offset at, double radius, Color colour) => canvas.drawCircle(
        at,
        radius,
        Paint()
          ..shader =
              RadialGradient(colors: [colour, colour.withValues(alpha: 0)])
                  .createShader(Rect.fromCircle(center: at, radius: radius)));
    light(Offset(size.width * .02, 0), 360, coral.withValues(alpha: .20));
    light(
        Offset(size.width, size.height * .12), 400, sky.withValues(alpha: .24));
    light(Offset(size.width * .6, size.height * .62), 440,
        violet.withValues(alpha: .13));
  }

  @override
  bool shouldRepaint(_GlowPainter old) => false;
}

/// A row of choices where one is on.
class Choice<T> extends StatelessWidget {
  const Choice(
      {super.key,
      required this.options,
      required this.value,
      required this.onPick});
  final Map<T, String> options;
  final T value;
  final ValueChanged<T> onPick;

  @override
  Widget build(BuildContext context) =>
      FittedBox(fit: BoxFit.scaleDown, child: row());

  Widget row() => Container(
        padding: const EdgeInsets.all(3),
        decoration: BoxDecoration(
            color: ink.withValues(alpha: .06),
            borderRadius: BorderRadius.circular(14)),
        child: Row(mainAxisSize: MainAxisSize.min, children: [
          for (final MapEntry(:key, value: name) in options.entries)
            Semantics(
              button: true,
              selected: key == value,
              child: GestureDetector(
                behavior: HitTestBehavior.opaque,
                onTap: () => onPick(key),
                child: AnimatedContainer(
                  duration: const Duration(milliseconds: 200),
                  padding:
                      const EdgeInsets.symmetric(horizontal: 11, vertical: 11),
                  decoration: BoxDecoration(
                    color: key == value
                        ? Colors.white
                        : Colors.white.withValues(alpha: 0),
                    borderRadius: BorderRadius.circular(11),
                    boxShadow: key == value
                        ? [
                            BoxShadow(
                                color: ink.withValues(alpha: .10),
                                blurRadius: 10,
                                offset: const Offset(0, 3))
                          ]
                        : null,
                  ),
                  child: Text(name,
                      style: TextStyle(
                          fontSize: 14,
                          fontWeight: FontWeight.w700,
                          color: key == value ? ink : quiet)),
                ),
              ),
            ),
        ]),
      );
}
