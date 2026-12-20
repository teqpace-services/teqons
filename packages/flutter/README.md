# teqons

2,545 open-source icons by [Teqpace](https://teqpace.com) in 10 styles: line, mono, solid, duo, duo outline, sticker, sticker duo, aurora, frost and gel 3D.

**[See every icon](https://teqpace-services.github.io/teqons/)** · [GitHub](https://github.com/teqpace-services/teqons)

```sh
flutter pub add teqons
```

```dart
import 'package:teqons/teqons.dart';

Ti(Teqons.wallet)
Ti(Teqons.wallet, v: TeqonStyle.gel, t: true, sz: 40)
TeqIcon(Teqons.wallet, style: TeqonStyle.gel, tile: true, size: 40)
```

The soft shadows in `gel` and the blur in `frost` need Flutter 3.44 or later. Older versions draw them crisp.

MIT licence.
