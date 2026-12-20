import 'dart:async';

import 'package:flutter/material.dart';
import 'package:teqons/teqons.dart';

const violet = Color(0xFF6A4DF5), coral = Color(0xFFFF7A5C);

class Order extends StatefulWidget {
  const Order({super.key});

  @override
  State<Order> createState() => _OrderState();
}

class _OrderState extends State<Order> {
  static const stops = [
    (Teqons.receipt, 'Order received', 'We have told the kitchen'),
    (Teqons.fire, 'Being cooked', 'About 10 minutes left'),
    (Teqons.truck, 'On the road', 'You can watch the rider here'),
  ];
  int passed = 0;
  Timer? clock;

  void pay() {
    clock?.cancel();
    setState(() => passed = 0);
    clock = Timer.periodic(const Duration(seconds: 1), (t) {
      setState(() => passed++);
      if (passed == stops.length) t.cancel();
    });
  }

  @override
  void dispose() {
    clock?.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Column(mainAxisSize: MainAxisSize.min, children: [
        for (final (i, (icon, title, note)) in stops.indexed) ...[
          ListTile(
            leading: AnimatedSwitcher(
              duration: const Duration(milliseconds: 400),
              transitionBuilder: (child, a) => ScaleTransition(scale: a, child: child),
              child: TeqIcon(
                icon,
                key: ValueKey(i < passed),
                style: i < passed ? TeqonStyle.aurora : TeqonStyle.line,
                tile: true,
                size: 52,
                primary: violet,
                secondary: coral,
              ),
            ),
            title: Text(title),
            subtitle: Text(note),
          ),
          if (i < stops.length - 1)
            Align(
              alignment: const Alignment(-.82, 0),
              child: AnimatedContainer(
                duration: const Duration(milliseconds: 700),
                width: 3,
                height: 24,
                color: i < passed ? violet : violet.withValues(alpha: .15),
              ),
            ),
        ],
        const SizedBox(height: 16),
        FilledButton.icon(
          onPressed: pay,
          icon: const TeqIcon(Teqons.wallet, primary: Colors.white, secondary: Colors.white),
          label: const Text('Pay now'),
        ),
      ]);
}
