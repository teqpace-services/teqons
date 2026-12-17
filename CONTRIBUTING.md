# Contributing to Teqons

## Requesting an icon
Open an **Icon request** issue, or 👍 an existing one. Each month we draw the most-voted requests and release them together.

## Drawing an icon (master rules)
Every style, weight and corner option is generated from one master SVG, so masters must follow these rules:

- 24 × 24 canvas, `viewBox="0 0 24 24"`, about 2px padding.
- **Strokes only** with `stroke-width="2"`, `stroke-linecap="round"`, `stroke-linejoin="round"`, `fill="none"` on the root.
- Root stroke colour `#023047` is the **primary** layer.
- Wrap the accent parts in `<g stroke="#FB8500">…</g>`. That's the **secondary** layer. Keep it to the one or two details that carry the meaning.
- Small solid dots may use `fill="#023047"`. Don't add any other colours, gradients, masks or text.
- Use lowercase kebab-case file names: `pos-terminal.svg`.
- Add the name to its section in `icons/categories.json`. Every icon belongs to exactly one section.
- Shared marks: `-add`, `-remove`, `-tick`, `-search`, `-time` sit as a small accent badge at the bottom right, with the base shape cut back around it; `-off` is an accent slash with the shape broken where it crosses; `-circle` and `-square` put the glyph inside a circle (r 9) or a rounded square (3,3 18×18, r 4).
- Check your drawing: `node scripts/sheet.mjs out.png name1 name2` renders a contact sheet.

Run `npm run build`. The build fails if a master uses an unexpected colour.
