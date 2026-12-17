# TeqMoji stickers

**Starter pack is out:** 12 Nigerian chat reactions with Teq, our mascot (a gold bean with a navy antenna and red bead), in `starter/`: SVG masters at 512×512, `tray.svg` and `pack.json` (phrases and emoji tags). Licence: CC BY 4.0.

Edit or add stickers with `python3 tools/pack.py` (the mascot parts live in `tools/gen.py`). The website's Stickers tab is built from `starter/pack.json`.

## Store packs (next)


Sticker masters will live here as SVG (static) and Lottie JSON (animated), with one folder per pack.

| Channel | Output the build will produce |
|---|---|
| WhatsApp | 512×512 WebP, ≤100 KB static / ≤500 KB animated, 3–30 per pack, 96×96 tray icon ≤50 KB, plus Android and iOS companion apps (WhatsApp's official sticker app template) |
| Telegram | 512×512 PNG/WebP static, `.tgs` (Lottie) animated, uploaded via @Stickers |
| Signal | 512×512 PNG, 4–40 per pack |
| Instagram / Facebook / Messenger | Transparent GIF/APNG uploaded to the Teqpace GIPHY channel (needs 5+ uploads to apply for a brand channel) |
| iMessage | Sticker pack app (Xcode sticker pack target) |
