import 'dart:math';

import 'package:flutter/material.dart';
import 'package:teqons/teqons.dart';

class StyleRing extends StatefulWidget {
  const StyleRing({super.key});

  @override
  State<StyleRing> createState() => _StyleRingState();
}

class _StyleRingState extends State<StyleRing> {
  static final looks = TeqonStyle.values.take(10).toList();
  int on = 9; // gel
  double turn = -.9; // how far the ring has turned, 1 is all the way round

  void pick(int i) => setState(() {
        on = i;
        turn += (-i / 10 - turn + .5) % 1 - .5; // the short way round
      });

  @override
  Widget build(BuildContext context) => SizedBox.square(
        dimension: 300,
        child: TweenAnimationBuilder(
          tween: Tween(end: turn),
          duration: const Duration(milliseconds: 700),
          curve: Curves.easeOutCubic,
          builder: (context, now, middle) => Stack(children: [
            Center(child: middle),
            for (var i = 0; i < 10; i++)
              Align(
                alignment: Alignment(sin((i / 10 + now) * 2 * pi), -cos((i / 10 + now) * 2 * pi)),
                child: IconButton.filled(
                  style: IconButton.styleFrom(
                    backgroundColor: Colors.white,
                    side: BorderSide(color: i == on ? Colors.coral : Colors.white, width: 2),
                  ),
                  tooltip: looks[i].name,
                  onPressed: () => pick(i),
                  icon: TeqIcon(Teqons.wallet, style: looks[i], size: 28),
                ),
              ),
          ]),
          child: AnimatedSwitcher(
            duration: const Duration(milliseconds: 300),
            transitionBuilder: (child, a) => ScaleTransition(scale: a, child: child),
            child: TeqIcon(Teqons.wallet, key: ValueKey(on), style: looks[on], size: 104),
          ),
        ),
      );
}
