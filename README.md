<img src="./brand/banner.gif" width="100%" alt="Teqons">

# Teqons

**Open-source icons with depth, by [Teqpace](https://teqpace.com).** You get 2,981 original icons in 61 sections (media, arrows, money with the naira sign, food, health, devices and more), in ten styles, with two colours you choose, three weights, round or sharp corners and an optional tile, all from one drawing and on every platform.

**[See and search every icon](https://teqons.teqpace.com)** · **[How to use them, step by step](https://teqons.teqpace.com/#docs)**

| Style | Short | What it is |
|---|---|---|
| `line` (default) | `l` | Two-colour outline: primary line with a secondary accent (default: Teqpace navy `#011B33` and coral `#FF7A5C`) |
| `mono` | `m` | One-colour outline, ideal with `currentColor` |
| `solid` | `s` | Filled, with a coloured accent |
| `duo` | `d` | Soft tinted body with a coloured accent |
| `duo-outline` | `do` | Thin lines and one accent on a soft coloured shape |
| `sticker` | `st` | Full-colour sticker: outline, flat colours, white edge, small shadow. We chose the colours for each icon; only the outline follows your primary colour. Best from 40 pixels up |
| `sticker-duo` | `sd` | The same sticker in your own two colours |
| `aurora` | `a` | Filled with a three-colour gradient made from your secondary colour |
| `frost` | `f` | Frosted glass over a coloured disc |
| `gel` | `g` | Glossy 3D |

Add `tile` to any style to put it on a rounded tile: a soft tint for most styles (the icon's own soft colour for `duo-outline` and `sticker`), the full gradient for `aurora`, dark glass for `gel`.

Names from earlier versions still work: `soft3d` and `3d` mean `gel`, `duotone` means `line`, and `badge` means `line` + `tile`.

Options: see the long and short names under **Use it**.

## Use it

Everything has two names, a long one and a short one. Use either; if you give both, the long one wins.

| | Long | Short |
|---|---|---|
| Web tag | `<teq>` or `<i teq="…">` | `<ti>` or `<i ti="…">` |
| React | `<Teqon>`, or one component per icon: `<WalletTeqon>` | `<Ti>` |
| Flutter | `TeqIcon(…)` | `Ti(…)` |
| JS function | `teqon()` | `ti()` |
| icon name | `name` | `n` |
| look | `variant`: `line` · `mono` · `solid` · `duo` · `duo-outline` · `sticker` · `sticker-duo` · `aurora` · `frost` · `gel` | `v`: `l` · `m` · `s` · `d` · `do` · `st` · `sd` · `a` · `f` · `g` |
| tile | `tile` | `t` |
| size | `size` | `sz` |
| colours | `primary`, `secondary` | `p`, `s` |
| weight | `weight`: `thin` · `regular` · `bold` | `w`: `t` · `r` · `b` |
| corners | `corners`: `round` · `sharp` | `c`: `r` · `s` |
| label | `label` (`title` in JS/React) | `l` |

**Web (any framework)**
```sh
npm install @teqons/core
```
```js
import { defineTeqonElement } from '@teqons/core';
defineTeqonElement(); // turns on <teq> and <ti> for the whole page
```
```html
<ti n="wallet"></ti>
<ti n="wallet" v="g" t sz="40"></ti>
<teq name="wallet" variant="gel" tile size="40"></teq>

<!-- or on the familiar <i> tag -->
<i ti="wallet" v="g" t></i>
<i teq="wallet" variant="gel" tile></i>
<i class="ti ti-wallet ti-gel ti-tile ti-32"></i> <!-- classes only -->
```
**Classes on `<i>`:** put `ti` and the icon first, then any of these: a style (`ti-mono` `ti-solid` `ti-duo` `ti-duo-outline` `ti-sticker` `ti-sticker-duo` `ti-aurora` `ti-frost` `ti-gel`), `ti-tile`, `ti-thin` or `ti-bold`, `ti-sharp`, a size in pixels (`ti-32`), or `ti-current` to take the colour of the text. Attributes win over classes.

Always close the tag: `<ti n="wallet"></ti>`, `<i ti="wallet"></i>`. Teqons only draws into an `<i>` marked with `ti`, `teq` or the `ti` class; every other `<i>` (italic text, other icon sets) is left alone. Browsers only register custom tags with a hyphen in the name, so `<teq>` and `<ti>` are drawn by a small page watcher instead: any `<teq>` or `<ti>` on the page, added later, or whose attributes change, is drawn automatically. For TypeScript JSX, add `/// <reference types="@teqons/core/tags" />`. The 0.1 tag `<teq-on>` still works.
```js
import { ti } from '@teqons/core';
el.innerHTML = ti('bank', { p: '#123524', s: '#3FA34D', w: 'b' });
```

**React**
```jsx
import { Ti, Teqon, WalletTeqon } from '@teqons/react';
<Ti n="wallet" v="g" t />
<Teqon name="wallet" variant="gel" tile />
<WalletTeqon variant="gel" tile size={32} secondary="#3FA34D" />
```
With `WalletTeqon` and the other single components, an app bundles only the icons it imports. `Ti` and `Teqon` load the whole set.
With server rendering, use React 18 or later so the ids inside the icons match between server and browser.

**Flutter**
```dart
Ti(Teqons.wallet, v: TeqonStyle.gel, t: true, sz: 40)
TeqIcon(Teqons.wallet, style: TeqonStyle.gel, tile: true, size: 40)
```
The soft shadows in `gel` and the blur in `frost` need Flutter 3.44 or later (`flutter_svg` 2.6). Older versions draw them crisp.

**Plain files**: `dist/svg/<style>/<name>.svg` (and `<style>-tile/`) and a `dist/teqons-sprite.svg` that follows `currentColor`.

## Platforms

| Platform | Package | Status |
|---|---|---|
| Web, any framework | [`@teqons/core`](https://www.npmjs.com/package/@teqons/core) (npm) | ✅ 0.5 |
| React | [`@teqons/react`](https://www.npmjs.com/package/@teqons/react) (npm) | ✅ 0.5 |
| Flutter | [`teqons`](https://pub.dev/packages/teqons) (pub.dev) | ✅ 0.5 |
| Vue, Svelte, Angular | `@teqons/vue` … | planned |
| React Native and Expo | [`@teqons/react-native`](https://www.npmjs.com/package/@teqons/react-native) (npm), [guide](packages/react-native) | ✅ 0.5 |
| Android (Jetpack Compose and views) | `com.teqpace:teqons` (Maven Central), [guide](packages/android) | ready, not on Maven Central yet |
| iPhone, iPad and Mac (SwiftUI and UIKit) | Swift package: add `https://github.com/teqpace-services/teqons` in Xcode, [guide](packages/ios) | ✅ 0.5 |
| Figma and FigJam | plugin, [guide](packages/figma) | ready, not in the Figma Community yet |
| Windows (WinUI / .NET `PathIcon`) | NuGet | planned |

## Build
```
npm run build   # drawings → core data, static SVGs (10 styles, with and without a tile), sprite, React, Flutter, React Native, Android, iOS, Figma plugin, website
npm test
```

## Requests
Can't find an icon? [Request one](../../issues/new?template=icon-request.yml). We draw the most-voted requests every month. See [CONTRIBUTING.md](CONTRIBUTING.md) for the drawing rules.

## In design apps
- **Teqli:** Teqons is built into the editor, in seven styles (not yet Duo outline and the two stickers). Chat sticker SVGs import as editable layers.
- **Figma, Canva and others:** use the SVG for Line and Mono. The other styles use masks, gradients or blur, which some apps drop, so use a PNG there if the SVG looks different.

## Stickers
142 TeqMoji stickers in eight packs (Naija, Teqpace, Every Day, Love, Hustle, Party, Guys, Ladies), each still and moving. See [stickers/](stickers/).

## Licence
| What | Licence |
|---|---|
| Icons in all ten styles, and the code | [MIT](LICENSE): free and open source, also in paid products |
| TeqMoji chat stickers and their characters (`stickers/`) | [Free to chat with and share](stickers/LICENCE.md), not to sell or use as a brand |
| Teqons name, logo and coral face (`brand/`) | [Only to point to Teqons](brand/LICENCE.md) |

The Bluetooth symbol in `bluetooth` is a trademark of the Bluetooth SIG, so follow their rules when you use it. `bluetooth-alt` is our own neutral version.

## Logo

The Teqons logo is in [`brand/`](brand): the full name, the T alone, the app icon, moving versions (`-moving`), and versions for dark pages and one colour. `node scripts/logo.mjs` draws them all again. Please read [how you can use it](brand/LICENCE.md).
