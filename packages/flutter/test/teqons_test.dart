// ignore_for_file: deprecated_member_use_from_same_package
import 'package:flutter/widgets.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:teqons/teqons.dart';

void main() {
  test('every icon gives a complete SVG in every style', () {
    for (final name in TeqIcon.names) {
      for (final style in TeqonStyle.values) {
        for (final tile in [false, true]) {
          final svg = teqonSvg(name,
              style: style,
              tile: tile,
              weight: 2.5,
              corners: TeqonCorners.sharp);
          expect(svg.contains('null') || svg.contains('NaN'), isFalse,
              reason: '$name $style');
          final ids =
              RegExp(r' id="([^"]+)"').allMatches(svg).map((m) => m[1]).toSet();
          for (final ref in RegExp(r'url\(#([^)]+)\)').allMatches(svg)) {
            expect(ids, contains(ref[1]), reason: '$name $style');
          }
        }
      }
    }
  });

  test('names from earlier versions still work', () {
    expect(teqonSvg(Teqons.wallet, style: TeqonStyle.soft3d),
        teqonSvg(Teqons.wallet, style: TeqonStyle.gel));
    expect(teqonSvg(Teqons.wallet, style: TeqonStyle.duotone),
        teqonSvg(Teqons.wallet));
    expect(teqonSvg(Teqons.wallet, style: TeqonStyle.badge),
        teqonSvg(Teqons.wallet, tile: true));
  });

  test('every SVG can be read by flutter_svg', () async {
    TestWidgetsFlutterBinding.ensureInitialized();
    for (final name in TeqIcon.names) {
      for (final style in TeqonStyle.values.take(10)) {
        final info = await vg.loadPicture(
            SvgStringLoader(teqonSvg(name, style: style)), null);
        info.picture.dispose();
      }
    }
  }, timeout: const Timeout(Duration(minutes: 5)));

  testWidgets('long and short widgets build, unknown names leave an empty box',
      (tester) async {
    await tester.pumpWidget(const Directionality(
      textDirection: TextDirection.ltr,
      child: Row(children: [
        TeqIcon(Teqons.wallet,
            style: TeqonStyle.gel,
            tile: true,
            size: 40,
            semanticLabel: 'Wallet'),
        Ti(Teqons.wallet, v: TeqonStyle.frost, sz: 32),
        Ti('no-such-icon', sz: 20),
      ]),
    ));
    await tester.pumpAndSettle();
    expect(tester.takeException(), isNull);
    expect(find.byType(SvgPicture), findsNWidgets(2));
  });
}
