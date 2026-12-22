<img src="https://raw.githubusercontent.com/teqpace-services/teqons/main/brand/banner.gif" width="100%" alt="Teqons">

# Teqons for iOS and macOS

2,981 free icons for your iPhone, iPad and Mac apps, each in 10 styles, made by [Teqpace](https://teqpace.com). Works with SwiftUI and UIKit.

You add one package, write one short line, and an icon appears. You can change its style, its two colours, its size and its thickness. There are no picture files to add: the package carries the drawings (about 250 KB) and draws each icon sharp at the size you ask for.

**[See and search every icon](https://teqons.teqpace.com)** · Licence: MIT (free for any app, including paid ones)

## Put your first icon on the screen

**1. Add the package.** In Xcode, choose **File › Add Package Dependencies…**, paste the package address, and press **Add Package**.

> **The address to paste:** `https://github.com/teqpace-services/teqons`. Xcode finds the package through the `Package.swift` file at the top of that repository. To try a copy on your Mac instead, choose **File › Add Package Dependencies… › Add Local…** and pick the Teqons folder.

**2. Tell your file about it.** Put this at the top of the Swift file where you want the icon:

```swift
import Teqons
```

**3. Use an icon** anywhere you would put a view:

```swift
Teqon(.wallet)
```

That's all. You need iOS 15 or macOS 12 or newer.

## Change how it looks

Add only the settings you want to change:

```swift
Teqon(.wallet, style: .gel, size: 48, color: .indigo, secondary: .orange)
```

| Setting | What it does | If you leave it out |
|---|---|---|
| `style` | Which of the 10 looks to use | `.line` |
| `size` | How wide and tall the icon is, in points | `24` |
| `color` | The main colour. Making it see-through fades the whole icon | Dark navy |
| `secondary` | The second colour, for the small details | Coral |
| `tile` | `true` puts the icon on a rounded square, like an app icon | `false` |
| `weight` | How thick the lines are: `.thin`, `.regular`, `.bold` (or any number from about 1 to 3) | `.regular` |
| `corners` | `.round` or `.sharp` | `.round` |
| `label` | Words that VoiceOver says aloud for people who can't see the icon | Nothing is said |

The settings go in the order of this table. You can leave any of them out.

### The 10 styles

| Write this | What you get | Good for |
|---|---|---|
| `.line` | Thin outline in two colours | Most screens |
| `.mono` | Outline in one colour | Menus, and icons that are switched off |
| `.solid` | Filled shape with a coloured detail | Menus, and icons that are switched on |
| `.duo` | Soft grey shape with a coloured detail | Calm pages and settings |
| `.duoOutline` | Thin lines on a soft coloured shape | Lists and categories |
| `.sticker` | Full-colour sticker with a white edge | Fun, friendly screens. Best at size 40 or more |
| `.stickerDuo` | The same sticker in your own two colours | Stickers that match your brand |
| `.aurora` | Filled with a smooth mix of colours | Things you want people to notice |
| `.frost` | Frosted glass | Large icons and empty pages |
| `.gel` | Shiny 3D | Welcome screens and big buttons |

In the `.sticker` style only the outline uses your main colour. The other colours belong to the drawing.

## Find the icon you want

1. Search on the [icon page](https://teqons.teqpace.com) and note the name, for example `arrow-right`.
2. In your code, write it after a dot with no dashes and a capital letter after each dash: `.arrowRight`.

You can also type `Teqon(.` and let Xcode suggest names. Each suggestion says what the icon is.

If the name comes from somewhere else, such as your server, pass the plain name: `Teqon("arrow-right")`. A name that doesn't exist leaves an empty space of the right size. It does not crash your app.

## Copy these into your app

**A button with an icon**

```swift
Button { } label: {
    Label { Text("Pay now") } icon: { Teqon(.wallet, size: 18, color: .white, secondary: .white) }
}
.buttonStyle(.borderedProminent)
```

**A tab bar**

```swift
TabView {
    HomeView().tabItem { Label { Text("Home") } icon: { Teqon(.home, style: .solid) } }
    WalletView().tabItem { Label { Text("Wallet") } icon: { Teqon(.wallet) } }
}
```

**A list**

```swift
List {
    Label { Text("Settings") } icon: { Teqon(.settings, style: .duoOutline, size: 32) }
    Label { Text("Account") } icon: { Teqon(.account, style: .duoOutline, size: 32) }
}
```

## UIKit

```swift
imageView.image = UIImage.teqon(.wallet, style: .gel, size: 40, tile: true)
button.setImage(.teqon(.bank, color: .systemIndigo), for: .normal)
```

## Other ways to use it

```swift
// A Core Graphics picture, 96 × 96 pixels
let image = Teqons.cgImage(.wallet, pixels: 96, options: TeqonOptions(style: .aurora))

// The same SVG text that the website and the web packages make
let svg = Teqons.svg(.wallet, options: TeqonOptions(style: .frost))

// Every name, for a picker or a search
let all = Teqons.names
```

## Good to know

- **Speed.** The drawings load the first time an icon is shown (about a twentieth of a second). To do that earlier, call `Teqons.preload()` from a background task when your app starts. Each icon is drawn once per size and colour and then kept in memory.
- **The same everywhere.** The icons are drawn by a copy of the same code as the website and the web packages, and the tests check that it gives exactly the same result for every icon in every style.
- **Dark mode.** Colours like `.primary` or `Color("Brand")` from your asset catalogue are read for the current appearance when the icon is drawn.

## For developers working on this package

- `node build.mjs` (from this folder) rebuilds the drawings, the icon names and the test files from `packages/core/src/icons.json`.
- `swift test` runs the tests on a Mac: the SVG text of all 2,981 icons in every style is compared with the JavaScript renderer, and icons are drawn with Core Graphics and compared with `rsvg-convert` when it is installed (pictures land in `.build/teqons-render/`). `swift test -c release --filter SpeedTests` prints how long drawing takes.

How it works: `TeqonSVG.swift` is a line-for-line copy of `packages/core/src/render.js` that writes the icon as SVG text, and `SVGRenderer.swift` draws that SVG with Core Graphics. It handles exactly what Teqons use: paths, circles, rectangles, gradients, masks, blur and drop shadows. No other library is needed.
