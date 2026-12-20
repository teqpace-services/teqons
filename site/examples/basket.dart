import 'package:flutter/material.dart';
import 'package:teqons/teqons.dart';

const violet = Color(0xFF6A4DF5), coral = Color(0xFFFF7A5C);

class Basket extends StatefulWidget {
  const Basket({super.key});

  @override
  State<Basket> createState() => _BasketState();
}

class _BasketState extends State<Basket> {
  static const dishes = [(Teqons.jollofRice, 'Rice'), (Teqons.pizza, 'Pizza'), (Teqons.burger, 'Burger'), (Teqons.cake, 'Cake')];
  int items = 0;

  @override
  Widget build(BuildContext context) => Column(mainAxisSize: MainAxisSize.min, children: [
        Row(mainAxisAlignment: MainAxisAlignment.spaceEvenly, children: [
          for (final (icon, name) in dishes)
            InkWell(
              borderRadius: BorderRadius.circular(16),
              onTap: () => setState(() => items++),
              child: Column(children: [
                TeqIcon(icon, style: TeqonStyle.sticker, size: 64),
                Text(name),
              ]),
            ),
        ]),
        const SizedBox(height: 40),
        // A new key makes the bump play again.
        TweenAnimationBuilder(
          key: ValueKey(items),
          tween: Tween(begin: items == 0 ? 1.0 : 1.25, end: 1.0),
          duration: const Duration(milliseconds: 600),
          curve: Curves.elasticOut,
          builder: (context, scale, child) => Transform.scale(scale: scale, child: child),
          child: Badge(
            label: Text('$items'),
            backgroundColor: violet,
            child: const TeqIcon(Teqons.cart, style: TeqonStyle.gel, size: 96, primary: violet, secondary: coral),
          ),
        ),
      ]);
}
