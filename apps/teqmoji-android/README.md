# TeqMoji for Android

A small app that adds the TeqMoji sticker packs to WhatsApp and WhatsApp Business, one tap each. Plain Java, no libraries, no permissions and no internet use.

```bash
node scripts/stickers.mjs --chat      # makes the WhatsApp files
node scripts/android-assets.mjs       # checks WhatsApp's limits and copies them into the app (not in git)
cd apps/teqmoji-android && ./gradlew assembleRelease
```

The app file lands in `app/build/outputs/apk/release/`. Needs JDK 17 or 21 and the Android SDK.

- The look: violet behind a gold Teq, dark or light with the phone, orbit rings, one gold button. Colours are in `res/values/colors.xml` and `res/values-night/colors.xml`. `Orbit.java` is the ring of packs, `Rings.java` the sky behind it.
- Fonts: Bricolage Grotesque and Public Sans, both under the Open Font License (`app/src/main/res/raw/`).
- `StickerProvider.java` is what WhatsApp reads. Its names are fixed by [WhatsApp's sample app](https://github.com/WhatsApp/stickers).
- When a pack's drawings change, raise its number in `REDRAWN` in `scripts/stickers.mjs`, or WhatsApp keeps the old ones.
- Builds are signed with the debug key. Use your own key before a Play Store release.
