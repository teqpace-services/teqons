// Films the example app for the pictures in the docs, without opening a window. Run tool/record.sh.
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:teqons_example/main.dart';

const size = Size(375, 780), frame = Duration(milliseconds: 50);

void main() {
  final out = Platform.environment['FRAMES']!,
      film = GlobalKey(),
      finger = ValueNotifier<(Offset, bool)?>(null);

  Future<void> font(String family, List<String> files) async {
    final loader = FontLoader(family);
    for (final f in files) {
      loader
          .addFont(File(f).readAsBytes().then((b) => ByteData.sublistView(b)));
    }
    await loader.load();
  }

  Future<void> shoot(
      WidgetTester t,
      String name,
      Future<void> Function(
              Future<void> Function(int ms) play,
              Future<void> Function(Offset at) tap,
              Future<void> Function(double by, int ms) drag)
          script) async {
    t.view.physicalSize = size * 2;
    t.view.devicePixelRatio = 2;
    addTearDown(t.view.reset);
    await t.runAsync(() async {
      await font('Bricolage', ['fonts/bricolage.ttf']);
      await font('PublicSans',
          ['fonts/public_sans.ttf', 'fonts/public_sans_bold.ttf']);
      await font('monospace', ['/System/Library/Fonts/SFNSMono.ttf']);
    });
    debugDisableShadows = false;
    Directory('$out/$name').createSync(recursive: true);
    var n = 0;
    Future<void> play(int ms) async {
      for (var i = 0; i < ms / frame.inMilliseconds; i++) {
        await t.runAsync(() => Future.delayed(
            const Duration(milliseconds: 15))); // lets new icons load
        await t.pump(frame);
        await t.runAsync(() async {
          final image = await (film.currentContext!.findRenderObject()!
                  as RenderRepaintBoundary)
              .toImage(pixelRatio: 2);
          final png = await image.toByteData(format: ui.ImageByteFormat.png);
          image.dispose();
          File('$out/$name/${'${n++}'.padLeft(4, '0')}.png')
              .writeAsBytesSync(png!.buffer.asUint8List());
        });
      }
    }

    Future<void> tap(Offset at) async {
      finger.value = (at, false);
      await play(250);
      finger.value = (at, true);
      final touch = await t.startGesture(at);
      await play(150);
      await touch.up();
      finger.value = (at, false);
      await play(100);
      finger.value = null;
    }

    Future<void> drag(double by, int ms) async {
      const from = Offset(187, 560);
      final touch = await t.startGesture(from),
          steps = ms ~/ frame.inMilliseconds;
      for (var i = 1; i <= steps; i++) {
        finger.value = (from - Offset(0, by * i / steps), true);
        await touch.moveBy(Offset(0, -by / steps), timeStamp: frame * i);
        await play(50);
      }
      await touch.up();
      finger.value = null;
    }

    await t.pumpWidget(RepaintBoundary(
      key: film,
      child: Stack(textDirection: TextDirection.ltr, children: [
        const ExampleApp(),
        IgnorePointer(
          child: ValueListenableBuilder(
            valueListenable: finger,
            builder: (_, f, __) => f == null
                ? const SizedBox()
                : CustomPaint(size: size, painter: _Finger(f.$1, f.$2)),
          ),
        ),
      ]),
    ));
    for (var i = 0; i < 20; i++) {
      await t.runAsync(() => Future.delayed(const Duration(milliseconds: 30)));
      await t.pump(frame);
    }
    await script(play, tap, drag);
    debugDisableShadows = true;
    debugDefaultTargetPlatformOverride = null;
  }

  testWidgets(
      'playground',
      (t) => shoot(t, 'playground', (play, tap, drag) async {
            Offset style(String name) => t.getCenter(find.byTooltip(name));
            await play(700);
            await tap(style('Sticker'));
            await play(1000);
            await tap(style('Aurora'));
            await play(900);
            await tap(t.getCenter(find.bySemanticsLabel('Colour pair 2')));
            await play(700);
            await tap(style('Gel 3D'));
            await play(900);
            await tap(t.getCenter(find.text('Tile')));
            await play(800);
            await tap(t.getCenter(find.text('No tile')));
            await play(300);
            await drag(420, 500);
            await play(700);
            await tap(
                t.getCenter(find.byTooltip('airplane').hitTestable().first));
            await play(1500);
          }),
      timeout: const Timeout(Duration(minutes: 5)));

  testWidgets(
      'everyday',
      (t) => shoot(t, 'everyday', (play, tap, drag) async {
            await t.tap(find.text('In an app'));
            for (var i = 0; i < 20; i++) {
              await t.runAsync(
                  () => Future.delayed(const Duration(milliseconds: 30)));
              await t.pump(frame);
            }
            await play(700);
            await tap(t.getCenter(find.text('Pizza')) - const Offset(0, 45));
            await play(450);
            await tap(t.getCenter(find.text('Cake')) - const Offset(0, 45));
            await play(450);
            await tap(t.getCenter(find.byTooltip('Add to favourites')));
            await play(700);
            await tap(t.getCenter(find.text('Pay now')));
            await play(5000);
          }),
      timeout: const Timeout(Duration(minutes: 5)));
}

class _Finger extends CustomPainter {
  _Finger(this.at, this.down);
  final Offset at;
  final bool down;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.drawCircle(
        at,
        down ? 15 : 19,
        Paint()
          ..color =
              const Color(0xFF0B1526).withValues(alpha: down ? .32 : .16));
    canvas.drawCircle(
        at,
        down ? 15 : 19,
        Paint()
          ..color = Colors.white.withValues(alpha: .9)
          ..style = PaintingStyle.stroke
          ..strokeWidth = 2);
  }

  @override
  bool shouldRepaint(_Finger old) => old.at != at || old.down != down;
}
