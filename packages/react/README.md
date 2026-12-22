<img src="https://raw.githubusercontent.com/teqpace-services/teqons/main/brand/banner.gif" width="100%" alt="Teqons">

# @teqons/react

2,981 open-source icons by [Teqpace](https://teqpace.com) in 10 styles: line, mono, solid, duo, duo outline, sticker, sticker duo, aurora, frost and gel 3D.

**[See every icon](https://teqons.teqpace.com)** · **[Step-by-step guide](https://teqons.teqpace.com/#docs-react)** · [GitHub](https://github.com/teqpace-services/teqons)

```sh
npm install @teqons/react
```

```jsx
import { WalletTeqon } from '@teqons/react';

<WalletTeqon />
<WalletTeqon variant="gel" tile size={40} secondary="#3FA34D" />
```

Your app bundles only the icons you import this way. To pick an icon by name, use `Ti`. It loads the whole set:

```jsx
import { Ti } from '@teqons/react';
<Ti n="wallet" v="g" t />
```

With server rendering, use React 18 or later.

## Options

| Option | Long | Short |
|---|---|---|
| look | `variant` | `v`: `l` `m` `s` `d` `do` `st` `sd` `a` `f` `g` |
| tile | `tile` | `t` |
| size | `size` | `sz` |
| colours | `primary`, `secondary` | `p`, `s` |
| weight | `weight`: `thin` `regular` `bold` | `w` |
| corners | `corners`: `round` `sharp` | `c` |
| label | `title` | `l` |

MIT licence.
