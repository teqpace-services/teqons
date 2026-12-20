import 'package:flutter/material.dart';
import 'package:teqons/teqons.dart';

class Switches extends StatelessWidget {
  const Switches({super.key});

  @override
  Widget build(BuildContext context) => const Row(mainAxisSize: MainAxisSize.min, children: [
        IconSwitch(Teqons.heart, Color(0xFFFF7A5C), 'Like'),
        IconSwitch(Teqons.star, Color(0xFFF5A623), 'Favourite'),
        IconSwitch(Teqons.bell, Color(0xFF6A4DF5), 'Remind me'),
      ]);
}

class IconSwitch extends StatefulWidget {
  const IconSwitch(this.icon, this.colour, this.label, {super.key});
  final String icon, label;
  final Color colour;

  @override
  State<IconSwitch> createState() => _IconSwitchState();
}

class _IconSwitchState extends State<IconSwitch> {
  bool on = false;

  @override
  Widget build(BuildContext context) => IconButton(
        tooltip: widget.label,
        isSelected: on,
        onPressed: () => setState(() => on = !on),
        icon: AnimatedSwitcher(
          duration: const Duration(milliseconds: 400),
          switchInCurve: Curves.easeOutBack,
          transitionBuilder: (child, a) => ScaleTransition(scale: a, child: child),
          // An outline when off, shiny when on.
          child: TeqIcon(
            widget.icon,
            key: ValueKey(on),
            style: on ? TeqonStyle.gel : TeqonStyle.mono,
            size: 46,
            primary: on ? widget.colour : Colors.black87,
            secondary: widget.colour,
          ),
        ),
      );
}
