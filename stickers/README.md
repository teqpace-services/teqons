# TeqMoji stickers

Teq, our mascot, in nine packs. Teq is a small gold flame with red hands and feet, and the red wave of the Teqpace logo for hair. In the Love pack Teq has a friend: the navy Teq with a gold bow. In the Guys and Ladies packs Teq wears ten hairstyles, from a low cut and locs to braids and shuku. Every sticker comes still and moving. They are free to chat with and share, but not to sell or use as a brand: see the [licence](LICENCE.md).

| Pack | Folder |
|---|---|
| Naija | [`naija/`](naija/) |
| Teqpace (our navy, red and white) | [`teqpace/`](teqpace/) |
| Every Day | [`every-day/`](every-day/) |
| Chat | [`chat/`](chat/) |
| Love | [`love/`](love/) |
| Hustle | [`hustle/`](hustle/) |
| Party | [`party/`](party/) |
| Guys | [`guys/`](guys/) |
| Ladies | [`ladies/`](ladies/) |

Each folder has the still SVGs, the moving ones in `animated/`, `tray.svg` and `pack.json` (phrases and emoji tags).

## All drawn by us
Every part is drawn in code in [`draw/`](draw/): Teq in `glow.mjs`, the hairstyles in `hair.mjs`, colours and motion in `kit.mjs`, props and hats in `props.mjs`, our own lettering in `letters.mjs` (no font needed), and the stickers in `packs.mjs`. No outside art, emoji font or typeface is used. Please don't add stickers with real people, logos or other brands' characters.

## Add a sticker
Add a line to its pack in `draw/packs.mjs`, then run `npm run stickers` and `npm run build`. A pack holds 3 to 30 stickers, which is WhatsApp's limit. You need `rsvg-convert` and ImageMagick.

## Files for chat apps
`node scripts/stickers.mjs --chat` makes these in `dist/stickers/`, and stops if a file breaks a size limit (also needs `cwebp`, `img2webp` and `ffmpeg`):

| For | Files |
|---|---|
| WhatsApp | 512×512 WebP, up to 100 KB still or 500 KB moving, a 96×96 tray icon, and the `contents.json` used by [WhatsApp's sample sticker apps](https://github.com/WhatsApp/stickers). Still and moving stickers must be separate packs. |
| Telegram | Moving: 512×512 WebM, up to 256 KB and 3 seconds. Still: use the WebP files. Upload them with Telegram's @Stickers bot. |
| Anything else | 512×512 PNG with a clear background |

## Android app
[`apps/teqmoji-android/`](../apps/teqmoji-android/) adds every pack to WhatsApp with one tap each.
