<img src="https://raw.githubusercontent.com/teqpace-services/teqons/main/brand/banner.gif" width="100%" alt="Teqons">

# @teqons/core

2,981 open-source icons by [Teqpace](https://teqpace.com) in 10 styles: line, mono, solid, duo, duo outline, sticker, sticker duo, aurora, frost and gel 3D.

**[See every icon](https://teqons.teqpace.com)** · **[Step-by-step guide](https://teqons.teqpace.com/#docs-web)** · [GitHub](https://github.com/teqpace-services/teqons)

```sh
npm install @teqons/core
```

## In HTML, with any framework

```js
import { defineTeqonElement } from '@teqons/core';
defineTeqonElement(); // once, in your main JavaScript file
```

```html
<ti n="wallet"></ti>
<ti n="wallet" v="g" t sz="40"></ti>
<i class="ti ti-wallet ti-gel ti-tile ti-32"></i>
```

Always close the tag.

## In JavaScript

```js
import { ti } from '@teqons/core';
el.innerHTML = ti('bank', { p: '#123524', s: '#3FA34D', w: 'b' });
```

That loads the whole set. To bundle only the icons you use:

```js
import { renderTeqon } from '@teqons/core/render';
import { Wallet } from '@teqons/core/drawings';
el.innerHTML = renderTeqon(Wallet, { variant: 'gel', size: 40 });
```

## Options

| Option | Long | Short |
|---|---|---|
| look | `variant` | `v`: `l` `m` `s` `d` `do` `st` `sd` `a` `f` `g` |
| tile | `tile` | `t` |
| size | `size` | `sz` |
| colours | `primary`, `secondary` | `p`, `s` |
| weight | `weight`: `thin` `regular` `bold` | `w` |
| corners | `corners`: `round` `sharp` | `c` |
| label | `label` (`title` in JS) | `l` |

MIT licence.
