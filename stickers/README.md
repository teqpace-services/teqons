# TeqMoji stickers

Teq, our mascot, in six packs. Teq is a small gold flame with red hands and feet, and the red wave of the Teqpace logo for hair. In the Love pack Teq has a friend: the navy Teq with a gold bow. Every sticker comes still and moving. Licence: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

| Pack | Folder |
|---|---|
| Naija | [`naija/`](naija/) |
| Teqpace (our navy, red and white) | [`teqpace/`](teqpace/) |
| Every Day | [`every-day/`](every-day/) |
| Love | [`love/`](love/) |
| Hustle | [`hustle/`](hustle/) |
| Party | [`party/`](party/) |

Each folder has the still SVGs, the moving ones in `animated/`, `tray.svg` and `pack.json` (phrases and emoji tags).

## All drawn by us
Every part is drawn in code in [`draw/`](draw/): Teq in `glow.mjs`, colours and motion in `kit.mjs`, props and hats in `props.mjs`, our own lettering in `letters.mjs` (no font needed), and the stickers in `packs.mjs`. No outside art, emoji font or typeface is used. Please don't add stickers with real people, logos or other brands' characters.

## Add a sticker
Add a line to its pack in `draw/packs.mjs`, then run `npm run stickers` and `npm run build`. A pack holds 3 to 30 stickers, which is WhatsApp's limit. You need `rsvg-convert` and ImageMagick.

## Files for chat apps
`node scripts/stickers.mjs --chat` makes these in `dist/stickers/`, and stops if a file breaks a size limit (also needs `cwebp`, `img2webp` and `ffmpeg`):

| For | Files |
|---|---|
| WhatsApp | 512×512 WebP, up to 100 KB still or 500 KB moving, a 96×96 tray icon, and the `contents.json` used by [WhatsApp's sample sticker apps](https://github.com/WhatsApp/stickers). Still and moving stickers must be separate packs. |
| Telegram | Moving: 512×512 WebM, up to 256 KB and 3 seconds. Still: use the WebP files. Upload them with Telegram's @Stickers bot. |
| Anything else | 512×512 PNG with a clear background |
