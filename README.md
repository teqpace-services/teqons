# Teqons

**Open-source duotone icons by [Teqpace](https://teqpace.com).** You get 168 icons to start, with two colours you choose, four styles, three weights and round or sharp corners, all from one source and on every platform.

| Style | What it is |
|---|---|
| `duotone` | Primary outline with a secondary accent (default: Teqpace navy `#011B33` and red `#BC2229`) |
| `mono` | Single colour line icon |
| `badge` | The icon on a soft tinted tile |
| `soft3d` | A gradient tile with a highlight, a drop shadow and a light glyph, for a 3D-like look |

Options: `primary`, `secondary`, `style`, `weight` (`thin` · `regular` · `bold` or a number), `corners` (`round` · `sharp`), `size`, `title` (for accessibility).

## Use it

**Web (any framework)**
```html
<script type="module">
  import { defineTeqonElement } from 'https://cdn.jsdelivr.net/npm/@teqons/core/+esm';
  defineTeqonElement();
</script>
<teq-on name="wallet" style-name="soft3d" size="40"></teq-on>
```
```js
import { teqon } from '@teqons/core';
el.innerHTML = teqon('bank', { primary: '#123524', secondary: '#3FA34D', weight: 'bold' });
```

**React**
```jsx
import { WalletTeqon } from '@teqons/react';
<WalletTeqon variant="badge" size={32} secondary="#3FA34D" />
```

**Flutter**
```dart
TeqonIcon(Teqons.wallet, style: TeqonStyle.soft3d, size: 40)
```

**Plain files**: `dist/svg/<style>/<name>.svg` and a `dist/teqons-sprite.svg` that follows `currentColor`.

## Platforms

| Platform | Package | Status |
|---|---|---|
| Web / JS / Web Component | `@teqons/core` (npm) | ✅ 0.1 |
| React | `@teqons/react` (npm) | ✅ 0.1 |
| Flutter | `teqons` (pub.dev) | ✅ 0.1 |
| Vue, Svelte, Angular | `@teqons/vue` … | planned |
| Android (Compose `ImageVector`) | Maven Central | planned |
| iOS / macOS (custom SF Symbols, palette mode) | Swift Package | planned |
| Windows (WinUI / .NET `PathIcon`) | NuGet | planned |
| React Native | `@teqons/react-native` | planned |
| Figma | Community file | planned |

## Build
```
npm run build   # icons → core data, static SVGs (4 styles), sprite, React, Flutter, website
```

## Requests
Can't find an icon? [Request one](../../issues/new?template=icon-request.yml). We draw the most-voted requests every month. See [CONTRIBUTING.md](CONTRIBUTING.md) for the drawing rules.

## Licence
Code and icons are [MIT](LICENSE). The TeqMoji sticker art (in `stickers/`) will be CC BY 4.0.
