import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:teqons/teqons.dart';
import 'package:teqons_example/main.dart';
import 'package:teqons_example/playground.dart';

void main() {
  for (final (device, size) in [
    ('small phone', const Size(320, 640)),
    ('phone', const Size(390, 844)),
    ('laptop', const Size(1280, 800))
  ]) {
    testWidgets('both screens fit on a $device', (tester) async {
      tester.view.physicalSize = size;
      tester.view.devicePixelRatio = 1;
      addTearDown(tester.view.reset);
      await tester.pumpWidget(const ExampleApp());
      await tester.pumpAndSettle();
      expect(tester.takeException(), isNull);
      await tester.tap(find.text('In an app'));
      await tester.pumpAndSettle();
      await tester.scrollUntilVisible(find.text('Pay now'), 100,
          scrollable: find.byType(Scrollable).last);
      expect(tester.takeException(), isNull);
    });
  }

  testWidgets('the code follows what you pick, search finds icons, copy works',
      (tester) async {
    tester.view.physicalSize = const Size(1280, 1000);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    String? copied;
    tester.binding.defaultBinaryMessenger
        .setMockMethodCallHandler(SystemChannels.platform, (call) async {
      if (call.method == 'Clipboard.setData')
        copied = (call.arguments as Map)['text'] as String;
      return null;
    });
    await tester.pumpWidget(const ExampleApp());
    await tester.pumpAndSettle();
    await tester.tap(find.byTooltip('Line'));
    await tester.pumpAndSettle();
    expect(find.text('TeqIcon(Teqons.wallet, size: 48)'), findsOneWidget);

    await tester.enterText(find.byType(TextField), 'arrow right');
    await tester.pumpAndSettle();
    await tester.tap(find.byTooltip('arrow-right'));
    await tester.tap(find.text('Bold'));
    await tester.pumpAndSettle();
    await tester
        .tap(find.text('TeqIcon(Teqons.arrowRight, weight: 2.5, size: 48)'));
    await tester.pumpAndSettle();
    expect(copied, 'TeqIcon(Teqons.arrowRight, weight: 2.5, size: 48)');

    await tester.enterText(find.byType(TextField), 'qqqq');
    await tester.pumpAndSettle();
    expect(find.textContaining('Nothing called'), findsOneWidget);
  });

  testWidgets('paying empties the basket and moves the order along',
      (tester) async {
    tester.view.physicalSize = const Size(800, 1000);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    await tester.pumpWidget(const ExampleApp());
    await tester.tap(find.text('In an app'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Pizza'));
    await tester.pumpAndSettle();
    expect(find.text('3'), findsOneWidget);
    await tester.tap(find.text('Pay now'));
    await tester.pump();
    expect(find.textContaining('Thank you'), findsOneWidget);
    await tester.pump(const Duration(milliseconds: 1100));
    await tester.pump(const Duration(milliseconds: 1100));
    await tester.pump(const Duration(milliseconds: 1100));
    await tester.pumpAndSettle();
    expect(find.text('Dinner\nis here.'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });

  test('the ring shows every style', () {
    // ignore: deprecated_member_use
    final old = {TeqonStyle.soft3d, TeqonStyle.duotone, TeqonStyle.badge};
    expect(styleNames.keys.toSet(), TeqonStyle.values.toSet().difference(old));
  });
}
