import 'package:flutter/material.dart';
import 'package:teqons/teqons.dart';

const violet = Color(0xFF6A4DF5), coral = Color(0xFFFF7A5C), quiet = Color(0xFF5F6E84);

class Menu extends StatefulWidget {
  const Menu({super.key});

  @override
  State<Menu> createState() => _MenuState();
}

class _MenuState extends State<Menu> {
  static const items = [(Teqons.home, 'Home'), (Teqons.search, 'Search'), (Teqons.bell, 'News'), (Teqons.user, 'Me')];
  int on = 0;

  // Flutter slides the highlight for you. Put this in your Scaffold's bottomNavigationBar.
  @override
  Widget build(BuildContext context) => NavigationBar(
        indicatorColor: violet.withValues(alpha: .12),
        selectedIndex: on,
        onDestinationSelected: (i) => setState(() => on = i),
        destinations: [
          for (final (icon, name) in items)
            NavigationDestination(
              label: name,
              icon: TeqIcon(icon, style: TeqonStyle.mono, primary: quiet), // quiet when off
              selectedIcon: TeqIcon(icon, style: TeqonStyle.aurora, primary: violet, secondary: coral), // colourful when on
            ),
        ],
      );
}
