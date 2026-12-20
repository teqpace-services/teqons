// The Teqons example app. It has two screens:
//   playground.dart  pick any icon and change its style, colours and thickness
//   everyday.dart    the icons inside ordinary app parts: buttons, a menu, a list
//
// Only want to see the shortest possible use? Open example.md beside this folder.
import 'package:flutter/material.dart';
import 'package:teqons/teqons.dart';

import 'everyday.dart';
import 'look.dart';
import 'playground.dart';

void main() => runApp(const ExampleApp());

class ExampleApp extends StatelessWidget {
  const ExampleApp({super.key});

  @override
  Widget build(BuildContext context) => MaterialApp(
        title: 'Teqons',
        debugShowCheckedModeBanner: false,
        theme: ThemeData(
          fontFamily: 'PublicSans',
          colorScheme: ColorScheme.fromSeed(seedColor: violet, surface: ground),
          scaffoldBackgroundColor: ground,
        ),
        home: const Home(),
      );
}

class Home extends StatefulWidget {
  const Home({super.key});

  @override
  State<Home> createState() => _HomeState();
}

class _HomeState extends State<Home> {
  int screen = 0;

  @override
  Widget build(BuildContext context) => Scaffold(
        body: Glow(
            child: IndexedStack(
                index: screen, children: const [Playground(), Everyday()])),
        // A bottom menu made with Teqons: quiet lines when off, full colour when on.
        bottomNavigationBar: NavigationBar(
          height: 68,
          backgroundColor: Colors.white,
          indicatorColor: violet.withValues(alpha: .12),
          selectedIndex: screen,
          onDestinationSelected: (i) => setState(() => screen = i),
          destinations: const [
            NavigationDestination(
              icon: Ti(Teqons.palette, v: TeqonStyle.mono, p: quiet),
              selectedIcon:
                  Ti(Teqons.palette, v: TeqonStyle.aurora, p: violet, s: coral),
              label: 'Playground',
            ),
            NavigationDestination(
              icon: Ti(Teqons.mobile, v: TeqonStyle.mono, p: quiet),
              selectedIcon:
                  Ti(Teqons.mobile, v: TeqonStyle.aurora, p: violet, s: coral),
              label: 'In an app',
            ),
          ],
        ),
      );
}
