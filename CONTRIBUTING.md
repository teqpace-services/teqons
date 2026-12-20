# Contributing to Teqons

Icons and code you add are shared under the [MIT licence](LICENSE). The [stickers](stickers/LICENCE.md) and the [logo](brand/LICENCE.md) have their own rules.

## Requesting an icon
Open an **Icon request** issue, or 👍 an existing one. Each month we draw the most-voted requests and release them together.

## Drawing an icon
Every style, weight and corner option is generated from one drawing. Drawings live in `icons/draw/`, one file per section, and shared shapes (file, folder, bell, shield, badges…) in `icons/draw/parts.mjs`.

```js
// icons/draw/weather.mjs
drop: [DROP, p('M8 14.200C8 16.300 9.300 17.800 11.400 18.100'), ''],
//     body  inner details                                      outer parts
```

- **Body**: the main closed shape, one path. **Inner details**: marks on the body (accent colour in Line, white when filled). **Outer parts**: accent parts outside the body.
- 24 × 24 canvas with about 2px of padding, lines 1.75 wide. No colours: the styles add them. Sticker colours come from the rules in `icons/colours.mjs`.
- Draw it yourself. Never trace or copy another icon set, and no company logos.
- Keep one accent idea per icon, soft full corners, curved ticks and arrowheads. Plain signs get a circle or square only if the name says so.
- Shared marks: `badge(drawing, 'add')` puts a small mark at the bottom right with a gap around it (`add`, `remove`, `tick`, `search`, `time`…); `slash(drawing)` makes the `-off` version.
- Open signs with no body (arrows, letters) use `sign(main, accent)`.
- The fourth item holds optional hints such as `f`, the place of the Frost disc. They are listed at the top of `packages/core/src/render.js`.
- Use lowercase kebab-case names: `pos-terminal`. Add the name to `GROUPS` in its file and to its section in `icons/categories.json`.
- Check your drawing: `node scripts/sheet.mjs out.png name1 name2` draws it in all ten styles (needs `rsvg-convert`).

Then run `npm run build` and `npm test`. The build fails on a hard-coded colour, a broken number, a repeated name or an icon with no section.

`packages/core/src/render.js` and `packages/flutter/lib/teqons.dart` draw the same styles. If you change one, change the other.
