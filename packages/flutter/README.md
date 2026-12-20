<img src="https://raw.githubusercontent.com/teqpace-services/teqons/main/brand/banner.gif" width="100%" alt="Teqons">

# Teqons for Flutter

2,545 free icons for your Flutter app, each in 10 styles, made by [Teqpace](https://teqpace.com).

You add one package, write one short line, and an icon appears. You can change its style, its two colours, its size and its thickness without downloading any picture files.

**[See and search every icon](https://teqons.teqpace.com)**

<img src="https://raw.githubusercontent.com/teqpace-services/teqons/main/packages/flutter/doc/playground.gif" width="270" alt="The example app in action: choosing styles and colours for a wallet icon on a ring, then picking an airplane"> <img src="https://raw.githubusercontent.com/teqpace-services/teqons/main/packages/flutter/doc/everyday.gif" width="270" alt="The example app in action: adding food to a basket, paying, and watching the order move along its path">

## Put your first icon on the screen

**1. Add the package.** Open a terminal in your app's folder and run:

```sh
flutter pub add teqons
```

**2. Tell your file about it.** Put this at the top of the Dart file where you want the icon:

```dart
import 'package:teqons/teqons.dart';
```

**3. Use an icon** anywhere you would put a widget:

```dart
TeqIcon(Teqons.wallet)
```

That's all. If your app was already running, stop it and start it again once, so it picks up the new package.

You need Flutter 3.27 or newer. Run `flutter --version` to check yours.

## Change how it looks

Add only the settings you want to change:

```dart
TeqIcon(
  Teqons.wallet,
  size: 48,
  style: TeqonStyle.gel,
  primary: Colors.indigo,
  secondary: Colors.orange,
)
```

| Setting | What it does | If you leave it out |
|---|---|---|
| `size` | How wide and tall the icon is | `24` |
| `style` | Which of the 10 looks to use | `TeqonStyle.line` |
| `primary` | The main colour | Dark navy |
| `secondary` | The second colour, for the small details | Coral |
| `weight` | How thick the lines are: `1.5` thin, `2` regular, `2.5` bold | `2` |
| `corners` | `TeqonCorners.round` or `TeqonCorners.sharp` | Round |
| `tile` | `true` puts the icon on a rounded square, like an app icon | `false` |
| `semanticLabel` | Words that a screen reader says aloud for people who can't see the icon | Nothing is said |

### The 10 styles

| Write this | What you get | Good for |
|---|---|---|
| `TeqonStyle.line` | Thin outline in two colours | Most screens |
| `TeqonStyle.mono` | Outline in one colour | Menus, and icons that are switched off |
| `TeqonStyle.solid` | Filled shape with a coloured detail | Menus, and icons that are switched on |
| `TeqonStyle.duo` | Soft grey shape with a coloured detail | Calm pages and settings |
| `TeqonStyle.duoOutline` | Thin lines on a soft coloured shape | Lists and categories |
| `TeqonStyle.sticker` | Full-colour sticker with a white edge | Fun, friendly screens. Best at size 40 or more |
| `TeqonStyle.stickerDuo` | The same sticker in your own two colours | Stickers that match your brand |
| `TeqonStyle.aurora` | Filled with a smooth mix of colours | Things you want people to notice |
| `TeqonStyle.frost` | Frosted glass | Large icons and empty pages |
| `TeqonStyle.gel` | Shiny 3D | Welcome screens and big buttons |

In the `sticker` style only the outline uses your main colour. The other colours belong to the drawing.

## Find the icon you want

1. Search on the [icon page](https://teqons.teqpace.com) and note the name, for example `arrow-right`.
2. In your code, write it after `Teqons.` with no dashes and a capital letter after each dash: `Teqons.arrowRight`.

You can also type `Teqons.` in your editor and let it suggest names as you type.

If the name comes from somewhere else, such as your server, pass the plain name:

```dart
TeqIcon('arrow-right')
```

A name that doesn't exist leaves an empty space. It does not crash your app.

## Copy these into your app

**A button with an icon**

```dart
FilledButton.icon(
  onPressed: () {},
  icon: const TeqIcon(Teqons.wallet, primary: Colors.white, secondary: Colors.white),
  label: const Text('Pay now'),
)
```

**An icon people can tap**

```dart
IconButton(
  tooltip: 'Search',
  onPressed: () {},
  icon: const TeqIcon(Teqons.search),
)
```

**A bottom menu**

```dart
NavigationBar(
  destinations: const [
    NavigationDestination(
      icon: TeqIcon(Teqons.home, style: TeqonStyle.mono),
      selectedIcon: TeqIcon(Teqons.home, style: TeqonStyle.solid),
      label: 'Home',
    ),
    NavigationDestination(
      icon: TeqIcon(Teqons.user, style: TeqonStyle.mono),
      selectedIcon: TeqIcon(Teqons.user, style: TeqonStyle.solid),
      label: 'Me',
    ),
  ],
)
```

**A row in a list**

```dart
ListTile(
  leading: const TeqIcon(Teqons.bell, style: TeqonStyle.gel, tile: true, size: 40),
  title: const Text('Notifications'),
  onTap: () {},
)
```

## The short way to write it

`Ti` is the same thing as `TeqIcon` with shorter names. Use whichever you prefer.

```dart
Ti(Teqons.wallet, v: TeqonStyle.gel, sz: 48, p: Colors.indigo, s: Colors.orange)
```

| Short | Long |
|---|---|
| `sz` | `size` |
| `v` | `style` |
| `p` | `primary` |
| `s` | `secondary` |
| `w` | `weight` |
| `c` | `corners` |
| `t` | `tile` |
| `l` | `semanticLabel` |

## Try the example app

This is the app in the moving pictures at the top. Smaller examples, with their code beside them, are on the [examples page](https://teqons.teqpace.com/#examples).

The example lets you pick any icon, change its look and copy the code for it. A second screen shows the icons inside a pretend food app.

```sh
git clone https://github.com/teqpace-services/teqons.git
cd teqons/packages/flutter/example
flutter run
```

## If something looks wrong

**"The argument type 'String' can't be assigned to the parameter type 'IconData'"**
You wrote `Icon(Teqons.wallet)`. Teqons have their own widget, so write `TeqIcon(Teqons.wallet)`.

**I can't see the icon on a dark background.**
The normal main colour is dark navy. Choose a light one: `TeqIcon(Teqons.wallet, primary: Colors.white)`.

**There is an empty space where the icon should be.**
The name is probably misspelt. Use `Teqons.` and let your editor suggest the name.

**The icon doesn't follow my app's icon colour.**
Teqons have two colours, so they don't copy the theme's single one. Pass it yourself: `primary: Theme.of(context).colorScheme.primary`.

**The `gel` shadows or the `frost` blur look hard-edged.**
The soft version needs Flutter 3.44 or newer. Run `flutter upgrade`.

**Will 2,545 icons make my app big?**
They add about 1 MB before your app is compressed. They are drawn from code, so they stay sharp at any size and work without internet.

Still stuck, or missing an icon? [Tell us on GitHub](https://github.com/teqpace-services/teqons/issues).

## Licence

MIT. Free to use in personal and paid apps. Keep the licence text with the package.
