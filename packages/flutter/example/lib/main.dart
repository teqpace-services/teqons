import 'package:flutter/material.dart';
import 'package:teqons/teqons.dart';

void main() => runApp(const ExampleApp());

class ExampleApp extends StatelessWidget {
  const ExampleApp({super.key});

  @override
  Widget build(BuildContext context) => const MaterialApp(
        home: Scaffold(
          body: Center(
            child: Wrap(spacing: 16, runSpacing: 16, children: [
              Ti(Teqons.wallet, sz: 48),
              Ti(Teqons.rocket, v: TeqonStyle.sticker, sz: 48),
              Ti(Teqons.heart, v: TeqonStyle.gel, t: true, sz: 48),
              TeqIcon(Teqons.home, style: TeqonStyle.duo, size: 48, secondary: Color(0xFF3FA34D)),
            ]),
          ),
        ),
      );
}
