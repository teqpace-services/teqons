<img src="https://raw.githubusercontent.com/teqpace-services/teqons/main/brand/banner.gif" width="100%" alt="Teqons">

# Teqons for Android

2,981 free icons for your Android app, each in 10 styles, made by [Teqpace](https://teqpace.com). Works with Jetpack Compose and with ordinary Android views.

You add one library, write one short line, and an icon appears. You can change its style, its two colours, its size and its thickness. There are no picture files to download: the library carries the drawings (about 250 KB) and draws each icon sharp at the size you ask for.

**[See and search every icon](https://teqons.teqpace.com)** · Licence: MIT (free for any app, including paid ones)

## Put your first icon on the screen

**1. Add the library.** Open your app's `build.gradle.kts` (the one inside the `app` folder) and add this line inside `dependencies { … }`:

```kotlin
implementation("com.teqpace:teqons:0.5.0")
```

Then press **Sync Now** in Android Studio.

> **Not on Maven Central yet.** Until it is, use the library from this folder: copy the `teqons` folder into your project, add `include(":teqons")` to `settings.gradle.kts`, and write `implementation(project(":teqons"))` instead of the line above.

**2. Use an icon** in any Compose screen:

```kotlin
import com.teqpace.teqons.*

Teqon(Teqons.Wallet)
```

That's all. You need Android 5.0 (API 21) or newer and Jetpack Compose.

## Change how it looks

Add only the settings you want to change:

```kotlin
Teqon(
    Teqons.Wallet,
    size = 48.dp,
    style = TeqonStyle.Gel,
    color = Color(0xFF3949AB),
    secondary = Color(0xFFFF9800),
)
```

| Setting | What it does | If you leave it out |
|---|---|---|
| `size` | How wide and tall the icon is | `24.dp` |
| `style` | Which of the 10 looks to use | `TeqonStyle.Line` |
| `color` | The main colour. Making it see-through fades the whole icon | Dark navy |
| `secondary` | The second colour, for the small details | Coral |
| `weight` | How thick the lines are: `TeqonWeight.Thin`, `TeqonWeight.Regular`, `TeqonWeight.Bold` (or any number from about 1 to 3) | Regular |
| `corners` | `TeqonCorners.Round` or `TeqonCorners.Sharp` | Round |
| `tile` | `true` puts the icon on a rounded square, like an app icon | `false` |
| `contentDescription` | Words that TalkBack says aloud for people who can't see the icon | Nothing is said |
| `modifier` | The usual Compose modifier, for padding, clicks and so on | None |

### The 10 styles

| Write this | What you get | Good for |
|---|---|---|
| `TeqonStyle.Line` | Thin outline in two colours | Most screens |
| `TeqonStyle.Mono` | Outline in one colour | Menus, and icons that are switched off |
| `TeqonStyle.Solid` | Filled shape with a coloured detail | Menus, and icons that are switched on |
| `TeqonStyle.Duo` | Soft grey shape with a coloured detail | Calm pages and settings |
| `TeqonStyle.DuoOutline` | Thin lines on a soft coloured shape | Lists and categories |
| `TeqonStyle.Sticker` | Full-colour sticker with a white edge | Fun, friendly screens. Best at 40 dp or more |
| `TeqonStyle.StickerDuo` | The same sticker in your own two colours | Stickers that match your brand |
| `TeqonStyle.Aurora` | Filled with a smooth mix of colours | Things you want people to notice |
| `TeqonStyle.Frost` | Frosted glass | Large icons and empty pages |
| `TeqonStyle.Gel` | Shiny 3D | Welcome screens and big buttons |

In the `Sticker` style only the outline uses your main colour. The other colours belong to the drawing.

## Find the icon you want

1. Search on the [icon page](https://teqons.teqpace.com) and note the name, for example `arrow-right`.
2. In your code, write it after `Teqons.` with no dashes and a capital letter at the start and after each dash: `Teqons.ArrowRight`.

You can also type `Teqons.` and let Android Studio suggest names. Each suggestion says what the icon is.

If the name comes from somewhere else, such as your server, pass the plain name: `Teqon("arrow-right")`. A name that doesn't exist leaves an empty space of the right size. It does not crash your app.

## Copy these into your app

**A button with an icon**

```kotlin
Button(onClick = { }) {
    Teqon(Teqons.Wallet, color = Color.White, secondary = Color.White, size = 18.dp)
    Spacer(Modifier.width(8.dp))
    Text("Pay now")
}
```

**An icon people can tap**

```kotlin
IconButton(onClick = { }) {
    Teqon(Teqons.Search, contentDescription = "Search")
}
```

**A bottom menu**

```kotlin
NavigationBar {
    NavigationBarItem(selected = true, onClick = { }, icon = { Teqon(Teqons.Home, style = TeqonStyle.Solid) }, label = { Text("Home") })
    NavigationBarItem(selected = false, onClick = { }, icon = { Teqon(Teqons.Wallet) }, label = { Text("Wallet") })
}
```

## Without Compose (ordinary views)

```kotlin
imageView.setTeqon(Teqons.Wallet, TeqonOptions(style = TeqonStyle.Gel, tile = true))

// or as a Drawable, for menus, buttons and anything else that takes one
val icon = TeqonDrawable(context, Teqons.Wallet, TeqonOptions(style = TeqonStyle.Solid))
```

Colours in `TeqonOptions` are plain colour numbers, for example `0xFF3949AB.toInt()` or `ContextCompat.getColor(context, R.color.brand)`.

You can also get the icon as a picture or as SVG text:

```kotlin
val bitmap = TeqonRenderer.bitmap(context, Teqons.Wallet, sizePx = 96)
val svg = TeqonRenderer.svg(context, Teqons.Wallet, TeqonOptions(style = TeqonStyle.Aurora))
```

## Good to know

- **Speed.** The drawings load the first time an icon is shown (about a twentieth of a second). To do that earlier, call `TeqonRenderer.preload(context)` from a background thread when your app starts. Each icon is drawn once per size and colour and then kept in memory.
- **The same everywhere.** The icons are drawn by a copy of the same code as the website and the web packages, and the tests check that it gives exactly the same result for every icon in every style.
- **App size.** About 380 KB.

## For developers working on this library

- `node build.mjs` (from this folder) rebuilds the drawings, the `Teqons` names and the test files from `packages/core/src/icons.json`.
- `./gradlew :teqons:testDebugUnitTest` runs the tests: the SVG text of all 2,981 icons in every style is compared with the JavaScript renderer, and icons are drawn with Android's own graphics (through Robolectric) and compared with `rsvg-convert` when it is installed. Pictures land in `teqons/build/teqons-render/`.
- `./gradlew :example:assembleDebug` builds a small example app (`example/`) that shows every style.

How it works: `TeqonSvg.kt` is a line-for-line copy of `packages/core/src/render.js` that writes the icon as SVG text, and `SvgRenderer.kt` draws that SVG with `android.graphics`. It handles exactly what Teqons use: paths, circles, rectangles, gradients, masks, blur and drop shadows. No other library is needed.
