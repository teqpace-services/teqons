# Teqons example

The smallest app that shows an icon:

```dart
import 'package:flutter/material.dart';
import 'package:teqons/teqons.dart';

void main() => runApp(const MaterialApp(
      home: Scaffold(
        body: Center(
          child: TeqIcon(Teqons.wallet, style: TeqonStyle.gel, size: 96),
        ),
      ),
    ));
```

Change `wallet` to another name, or `gel` to another style, and save to see it change.

## The full example app

This folder is a complete app with two screens:

| File | What it shows |
|---|---|
| `lib/playground.dart` | Pick any icon, change its style, colours and thickness, and copy the code |
| `lib/everyday.dart` | The icons in a button, a bottom menu, a delivery path, a tappable heart and a basket with a number |

To run it:

```sh
git clone https://github.com/teqpace-services/teqons.git
cd teqons/packages/flutter/example
flutter run
```

The fonts in `fonts/` are Bricolage Grotesque and Public Sans, both under the SIL Open Font License (included there). Teqons doesn't need them.
