// The icons in ordinary app parts. Copy any of these into your own app.
// Tap a dish to add it to the basket, then tap Pay now and watch the order move.
import 'dart:async';

import 'package:flutter/material.dart';
import 'package:teqons/teqons.dart';

import 'look.dart';

class Everyday extends StatefulWidget {
  const Everyday({super.key});

  @override
  State<Everyday> createState() => _EverydayState();
}

class _EverydayState extends State<Everyday> {
  bool liked = false;
  int basket = 2;
  int stage = 2; // how many stops the order has passed
  Timer? clock;

  void add() => setState(() => basket++);

  void pay() {
    clock?.cancel();
    setState(() {
      basket = 0;
      stage = 0;
    });
    clock = Timer.periodic(const Duration(milliseconds: 1100), (t) {
      setState(() => stage++);
      if (stage == 3) t.cancel();
    });
  }

  @override
  void dispose() {
    clock?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => SafeArea(
        bottom: false,
        child: Align(
          alignment: Alignment.topCenter,
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 560),
            child: ListView(
                padding: const EdgeInsets.fromLTRB(20, 20, 20, 40),
                children: [
                  Text(
                      const [
                        'Thank you.\nWe’re on it.',
                        'We have\nyour order.',
                        'Dinner is\non its way.',
                        'Dinner\nis here.'
                      ][stage],
                      style: headline.copyWith(fontSize: 38)),
                  const SizedBox(height: 8),
                  const Text('A pretend food app. Every icon here is a Teqon.',
                      style: TextStyle(fontSize: 16, color: quiet)),
                  const SizedBox(height: 28),

                  // 1. Big, colourful icons for the things people choose between.
                  Row(children: [
                    for (final (icon, name) in const [
                      (Teqons.jollofRice, 'Rice'),
                      (Teqons.pizza, 'Pizza'),
                      (Teqons.burger, 'Burger'),
                      (Teqons.cake, 'Cake')
                    ])
                      Expanded(child: Dish(icon, name, onTap: add)),
                  ]),
                  const SizedBox(height: 32),

                  // 2. A delivery path: each stop has an icon, joined by a line.
                  Stop(Teqons.receipt, 'Order received',
                      'We have told the kitchen',
                      done: stage > 0),
                  Stop(Teqons.fire, 'Being cooked', 'About 10 minutes left',
                      done: stage > 1),
                  Stop(Teqons.truck, 'On the road',
                      'You can watch the rider here',
                      done: stage > 2, last: true),
                  const SizedBox(height: 24),

                  // 3. An icon you can tap, with a different look when it is on.
                  Row(children: [
                    IconButton(
                      tooltip: liked
                          ? 'Remove from favourites'
                          : 'Add to favourites',
                      onPressed: () => setState(() => liked = !liked),
                      icon: AnimatedSwitcher(
                        duration: const Duration(milliseconds: 250),
                        transitionBuilder: (child, a) =>
                            ScaleTransition(scale: a, child: child),
                        child: liked
                            ? const Ti(Teqons.heart,
                                key: ValueKey(true),
                                v: TeqonStyle.gel,
                                p: coral,
                                s: violet,
                                sz: 34)
                            : const Ti(Teqons.heart,
                                key: ValueKey(false),
                                v: TeqonStyle.mono,
                                p: ink,
                                sz: 34),
                      ),
                    ),
                    const SizedBox(width: 8),

                    // 4. An icon with a number on it.
                    IconButton(
                      tooltip: 'Add one more to the basket',
                      onPressed: add,
                      icon: Badge(
                        label: Text('$basket'),
                        isLabelVisible: basket > 0,
                        backgroundColor: violet,
                        child: const Ti(Teqons.cart, p: ink, s: violet, sz: 34),
                      ),
                    ),
                    const SizedBox(width: 16),

                    // 5. An icon inside a button.
                    Expanded(
                      child: FilledButton.icon(
                        style: FilledButton.styleFrom(
                          backgroundColor: ink,
                          padding: const EdgeInsets.symmetric(vertical: 18),
                          textStyle: const TextStyle(
                              fontFamily: 'PublicSans',
                              fontSize: 16,
                              fontWeight: FontWeight.w700),
                        ),
                        onPressed: pay,
                        icon: const Ti(Teqons.wallet, p: Colors.white, s: sky),
                        label: const Text('Pay now'),
                      ),
                    ),
                  ]),
                ]),
          ),
        ),
      );
}

/// A dish that bounces when you tap it.
class Dish extends StatefulWidget {
  const Dish(this.icon, this.name, {super.key, required this.onTap});
  final String icon, name;
  final VoidCallback onTap;

  @override
  State<Dish> createState() => _DishState();
}

class _DishState extends State<Dish> {
  bool down = false;

  void press(bool now) => setState(() => down = now);

  @override
  Widget build(BuildContext context) => Semantics(
        button: true,
        label: 'Add ${widget.name} to the basket',
        excludeSemantics: true,
        child: GestureDetector(
          behavior: HitTestBehavior.opaque,
          onTapDown: (_) => press(true),
          onTapCancel: () => press(false),
          onTapUp: (_) => press(false),
          onTap: widget.onTap,
          child: Column(children: [
            AnimatedScale(
              scale: down ? .8 : 1,
              duration: Duration(milliseconds: down ? 90 : 500),
              curve: down ? Curves.easeOut : Curves.elasticOut,
              child: Ti(widget.icon, v: TeqonStyle.sticker, sz: 64),
            ),
            const SizedBox(height: 8),
            Text(widget.name,
                style: const TextStyle(
                    fontSize: 15, fontWeight: FontWeight.w700, color: ink)),
          ]),
        ),
      );
}

/// One stop on the delivery path. When it is done, its icon fills with colour and the line runs on to the next stop.
class Stop extends StatelessWidget {
  const Stop(this.icon, this.title, this.note,
      {super.key, required this.done, this.last = false});
  final String icon, title, note;
  final bool done, last;

  @override
  Widget build(BuildContext context) => IntrinsicHeight(
        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Column(children: [
            AnimatedSwitcher(
              duration: const Duration(milliseconds: 450),
              transitionBuilder: (child, a) => FadeTransition(
                opacity: a,
                child: ScaleTransition(
                    scale: a.drive(Tween(begin: .6, end: 1.0)
                        .chain(CurveTween(curve: Curves.easeOutBack))),
                    child: child),
              ),
              child: Ti(icon,
                  key: ValueKey(done),
                  t: true,
                  v: done ? TeqonStyle.aurora : TeqonStyle.line,
                  p: violet,
                  s: coral,
                  sz: 52),
            ),
            if (!last)
              Expanded(
                child: Container(
                  width: 3,
                  margin: const EdgeInsets.symmetric(vertical: 6),
                  decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(2),
                      color: violet.withValues(alpha: .15)),
                  child: TweenAnimationBuilder(
                    tween: Tween(end: done ? 1.0 : 0.0),
                    duration: const Duration(milliseconds: 700),
                    curve: Curves.easeInOut,
                    builder: (context, grown, _) => Transform.scale(
                      scaleY: grown,
                      alignment: Alignment.topCenter,
                      child: const DecoratedBox(
                        decoration: BoxDecoration(
                          borderRadius: BorderRadius.all(Radius.circular(2)),
                          gradient: LinearGradient(
                              begin: Alignment.topCenter,
                              end: Alignment.bottomCenter,
                              colors: [violet, coral]),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
          ]),
          const SizedBox(width: 16),
          Expanded(
            child: Padding(
              padding: const EdgeInsets.only(top: 4, bottom: 30),
              child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(title,
                        style: const TextStyle(
                            fontSize: 17,
                            fontWeight: FontWeight.w700,
                            color: ink)),
                    const SizedBox(height: 2),
                    Text(note,
                        style: const TextStyle(fontSize: 15, color: quiet)),
                  ]),
            ),
          ),
        ]),
      );
}
