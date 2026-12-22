# Teqons for Figma

Put any of the 2,981 Teqons icons into your Figma or FigJam file. Search for an icon, pick one of the ten styles, choose your two colours and a size, then click the icon or drag it onto the canvas. It arrives as a normal vector layer you can edit like anything else you draw.

No internet connection is needed. Every icon is already inside the plugin.

## What you need

- The **Figma desktop app** for Mac or Windows. Plugins you load from your own computer only work in the desktop app, not in a web browser.
- This folder, `packages/figma`, on your computer. You get it by downloading the Teqons project from GitHub (the green **Code** button, then **Download ZIP**) and unzipping it.

## Add the plugin to Figma (one time only)

1. Open the Figma desktop app and open any design file (or a FigJam board).
2. Open the main menu (the Figma icon at the top left), then choose **Plugins → Development → Import plugin from manifest…**
3. Find this folder and choose the file **`manifest.json`** (it is in `packages/figma`, next to this README).
4. That's it. Teqons now shows up under **Plugins → Development → Teqons**.

You choose `manifest.json`; it points Figma at the ready-made files in the `dist` folder, so there is nothing to build first.

## Use it

1. Open it with **Plugins → Development → Teqons**. A small window opens.
2. **Search**: type a word such as `wallet`, `arrow left` or `food`. It looks at icon names and section names. Press `/` to jump to the search box and `Esc` to clear it.
3. **Sections**: the pills under the settings (Media, Arrows, Money, Naija life…) show one section at a time. **All** shows everything.
4. **Style**: pick Line, Mono, Solid, Duo, Duo outline, Sticker, Sticker duo, Aurora, Frost or Gel. The whole grid changes so you can see it straight away.
5. **Colours**: the two round squares are your main colour and your accent colour. Click one to type a colour code (such as `#011B33`), use the colour picker or pick a ready-made colour. The arrows button swaps the two; the circle button goes back to Teqpace navy and coral.
6. **Size**: how big the icon is on the canvas, from 16 to 256 pixels.
7. **Tile** puts the icon on a soft rounded square. **Thin / Regular / Bold** sets how thick the lines are; **Round / Sharp** sets the corners.
8. **Add an icon**:
   - **Click** it: it lands in the middle of what you are looking at and is selected. Click more icons and they line up in a row beside it.
   - **Drag** it onto the canvas, or into a frame: it lands where you let go.
9. **Add all**: the button at the bottom adds every icon you can see right now (the whole section you picked, or all your search results) in a neat grid inside a new frame. If that is more than 300 icons it asks you to click again first, as it takes a little while.

The plugin remembers your style, colours and size for next time, and shows the icons you added last under **Recently added**.

Each icon you add is named after it, for example `wallet / gel`, so you can find it in the Layers panel.

### Good to know

- Line, Mono and Duo outline are plain lines and fills, so they are the easiest to edit and recolour in Figma afterwards.
- Gel, Frost and Aurora use soft shadows, blurs and gradients, and some styles use masks. Figma turns these into its own effects when the icon comes in, so a few of them may look slightly different from the Teqons website. If one doesn't look right, try another style or let us know on GitHub.
- Sticker styles look best at 40 pixels or bigger.
- In FigJam, **Add all** puts the icons in a section instead of a frame.
- Drag the small lines in the bottom-right corner of the plugin window to make it bigger.

## Keeping it up to date

The `dist` folder holds the finished plugin. When the Teqons icons change, anyone with [Node.js](https://nodejs.org) can rebuild it from the top of the project:

```sh
node packages/figma/build.mjs
```

This reads the icons and the drawing code from `packages/core` and writes `dist/ui.html` and `dist/code.js` again. Figma picks up the new files the next time you open the plugin. Only edit the files in `src/`; the files in `dist/` are overwritten by the build.

To check the result without Figma (it needs Google Chrome for the second half):

```sh
node packages/figma/check.mjs
```

It draws every icon in every style, opens the plugin window in a hidden Chrome window, and makes sure the grid, search, sections, colours and buttons work with no errors. It does not run anything inside Figma itself.

## Files

| File | What it is |
|---|---|
| `manifest.json` | What you import into Figma. It tells Figma the plugin's name and where its files are. No internet access is allowed. |
| `dist/ui.html` | The plugin window, with all icons inside (built). |
| `dist/code.js` | The part that puts icons on the canvas (built). |
| `src/ui.template.html`, `src/code.js` | The sources the two files above are built from. |
| `build.mjs` | Builds `dist/` from `src/` and `packages/core`. |
| `check.mjs` | Checks the build without Figma. |

## Publishing to the Figma Community

Not done yet. Publishing is done later by the owner of the Teqpace Figma account, from the Figma desktop app (**Plugins → Development → Manage plugins in development → Publish**). Figma then gives the plugin its own ID, which replaces the placeholder `"id"` in `manifest.json`, and asks for a cover image, an icon and a description.

## Licence

The plugin and the icons are free to use under the [MIT licence](./LICENSE), the same as the rest of Teqons. The Teqons name and logo shown in the plugin window are covered by [brand/LICENCE.md](../../brand/LICENCE.md).
