<img src="https://raw.githubusercontent.com/teqpace-services/teqons/main/brand/banner.gif" width="100%" alt="Teqons">

# @teqons/react-native

2,981 open-source icons by [Teqpace](https://teqpace.com) for React Native and Expo apps, in 10 styles: line, mono, solid, duo, duo outline, sticker, sticker duo, aurora, frost and gel 3D.

**[See every icon](https://teqons.teqpace.com)** · **[Step-by-step guide](https://teqons.teqpace.com/#docs)** · [GitHub](https://github.com/teqpace-services/teqons)

## Add it to your app

Open a terminal in your app's folder and run this:

```sh
npm install @teqons/react-native react-native-svg
```

Made with Expo? Run these two instead, so Expo picks the right version of react-native-svg:

```sh
npm install @teqons/react-native
npx expo install react-native-svg
```

For a plain React Native app (not Expo), also run `npx pod-install` once for iPhone.

## Use an icon

Find the icon on [teqons.teqpace.com](https://teqons.teqpace.com) and note its name, like `arrow-right`. Take out the dashes, start each word with a capital and add `Teqon` at the end: `ArrowRightTeqon`.

```jsx
import { WalletTeqon } from '@teqons/react-native';

<WalletTeqon />
<WalletTeqon variant="gel" tile size={40} secondary="#3FA34D" />
```

To pick an icon by its name, use `Teqon`, or `Ti` for short. These load the whole set:

```jsx
import { Teqon, Ti } from '@teqons/react-native';

<Teqon name="wallet" variant="gel" tile />
<Ti n="wallet" v="g" t />
```

A button that reads out "Like" to people using a screen reader:

```jsx
import { Pressable } from 'react-native';
import { HeartTeqon } from '@teqons/react-native';

<Pressable onPress={like}>
  <HeartTeqon size={32} variant={liked ? 'gel' : 'mono'} title="Like" />
</Pressable>
```

## Styles

| Style | Short |
|---|---|
| `line` (the default) | `l` |
| `mono` | `m` |
| `solid` | `s` |
| `duo` | `d` |
| `duo-outline` | `do` |
| `sticker` | `st` |
| `sticker-duo` | `sd` |
| `aurora` | `a` |
| `frost` | `f` |
| `gel` | `g` |

## Options

| Option | Long | Short |
|---|---|---|
| look | `variant`, or `style` as a word: `style="gel"` | `v` |
| tile | `tile` | `t` |
| size, in points (default 24) | `size` | `sz` |
| main colour | `primary`, or `color` | `p` |
| accent colour | `secondary` | `s` |
| weight | `weight`: `thin` `regular` `bold` | `w` |
| corners | `corners`: `round` `sharp` | `c` |
| label for screen readers | `title` | `l` |

Colours can be codes like `#3FA34D`, names like `teal`, or `rgb(63, 163, 77)`. A `style` object (`style={{ margin: 4 }}`) works as on any view, and so do `onPress` and `testID`.

## If something goes wrong

- **"Unable to resolve react-native-svg"**: run the install step above again, then restart the app with `npx expo start -c` (Expo) or `npx react-native start --reset-cache`.
- **"Unable to resolve @teqons/core/drawings"**: your app is older than Expo SDK 53 or React Native 0.79. Add `config.resolver.unstable_enablePackageExports = true;` to `metro.config.js`, or update the app.
- **Gel and frost look flat**: update react-native-svg to 15.6 or newer (`npx expo install react-native-svg`). Their soft shadows need it.

[Full guide](https://teqons.teqpace.com/#docs) · MIT licence.
