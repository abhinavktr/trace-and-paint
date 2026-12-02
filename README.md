# Trace & Paint — Android app

A trace-then-colour drawing game for young kids (ages 3–6). The child follows a dotted outline with a finger, starting at the pink X. When the shape is traced, they pick a colour and tap to paint it, and the shape gets a smiley face. Scoring gives 1–3 stars for how well the child stayed on the line. There are 12 levels, from Circle to Flower. Each level unlocks the next one.

It's built with **Capacitor 9**: the game itself is HTML/JS in `src/`, wrapped in a native Android project in `android/`.

- Fully offline. The `INTERNET` permission is removed in the manifest, and there are no ads, analytics, or accounts.
- Progress and the sound setting are saved only on the device.
- Haptics, portrait lock, splash screen, and Android back-button handling (it closes a popup first, then exits).
- App ID `com.abhi.traceandpaint`. You can change it in `capacitor.config.json` **before your first Play upload**, because Play won't let you change it afterwards.

## Project layout

```
src/index.html      screen layout + styles
src/game.js         game logic (tracing, scoring, painting, menus, native hooks)
src/levels.js       the 12 shapes — add a level by adding a closed SVG path
scripts/build.mjs   bundles src/ → www/
scripts/make-icons.mjs  draws the icon/splash artwork in assets/
assets/             icon + splash sources, plus play-store-icon-512.png for the listing
android/            native project (open this in Android Studio)
```

## Build it

You need **Node 24+**, **Android Studio** (latest), and JDK 21 (this comes bundled with Android Studio).

```bash
npm install
npm run android        # builds the game, syncs it into android/, opens Android Studio
```

In Android Studio, press ▶ Run to test on a phone or emulator. Run `npm run sync` after every change in `src/`.

Changed the icon art? Run `node scripts/make-icons.mjs && npm run icons`.

## Release to Google Play

1. **Create an upload key** (one time; keep it safe and back it up):
   `keytool -genkey -v -keystore upload-key.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000`
2. **Bump the version** for each release in `android/app/build.gradle`: `versionCode` (+1 every upload) and `versionName`.
3. **Build the bundle**: Android Studio → *Build → Generate Signed App Bundle / APK → Android App Bundle*, pick the key, then choose *release*. Output: `android/app/release/app-release.aab`.
4. **Play Console**: create the app, set it as *Game* / *Free*, then upload the .aab to *Internal testing* first. New personal developer accounts must run a closed test with at least 12 testers for 14 days before production.

### Kids-app checklist (Play Families policy)

- **Target audience**: choose ages 5 and under / 6–8. This puts the app under the Families policy.
- **Data safety**: "No data collected, no data shared". This is accurate, because there is no network permission and no SDKs.
- **Ads**: declare "No ads". If you add ads later, you can only use Families-certified ad SDKs.
- **Privacy policy URL**: required for apps aimed at children even when they collect nothing. A one-page policy saying exactly that is enough.
- **Content rating**: complete the IARC questionnaire (it should come out as Everyone / PEGI 3).
- **Store listing**: 512×512 icon (`assets/play-store-icon-512.png`), 1024×500 feature graphic, and at least 2 phone screenshots.
- Keep the store listing and all artwork original, with no well-known cartoon characters.

## Ideas for v1.1

More shape packs (animals, vehicles, letters and numbers for tracing practice), a free-draw sticker mode, a parental gate in front of any settings or links, and in-app purchase for packs. That last one would need billing and a Families-compliant setup.
