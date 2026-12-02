# Trace & Paint — Android app

A trace-then-colour drawing game for young kids (ages 3–6). The child follows a dotted outline with a finger, starting at the pink X. When the shape is traced, they pick a colour and tap to paint it, and the shape gets a smiley face. Scoring gives 1–3 stars for how well the child stayed on the line. There are 24 levels in two packs, from Circle to Kitty. Each level unlocks the next one.

It's built with **Capacitor 9**: the game itself is HTML/JS in `src/`, wrapped in a native Android project in `android/`.

- Fully offline. The `INTERNET` permission is removed in the manifest, and there are no ads, analytics, or accounts.
- Progress and the sound setting are saved only on the device.
- Synthesised sounds (pencil scribble, rising notes, pops, fanfare) and a music-box loop; the sound button cycles music + effects / effects only / off.
- Haptics, portrait lock, splash screen, and Android back-button handling (it closes a popup first, then exits).
- App ID `com.abhi.traceandpaint`. You can change it in `capacitor.config.json` **before your first Play upload**, because Play won't let you change it afterwards.

## Project layout

```
src/index.html      screen layout + styles
src/game.js         game logic (tracing, scoring, painting, menus, native hooks)
src/levels.js       the 24 shapes (in packs)
src/sound.js        all sounds and music, generated in code — add a level by adding a closed SVG path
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

## Test builds

Every push to `main` builds a debug APK on GitHub and posts it at Releases → *Test build (latest)*. Open that page on an Android phone to install it.

## Release to Google Play

Everything for the listing is in `store/`: listing text and questionnaire answers (`listing.md`), the 512 px icon, the feature graphic and 4 screenshots. The privacy policy page is `docs/index.html`.

1. **Publish the privacy policy**: in GitHub, open the repo → Settings → Pages → *Deploy from a branch* → `main` / `/docs`. The URL becomes `https://abhinavktr.github.io/trace-and-paint/`.
2. **Create an upload key** (one time, on any computer with Java or Android Studio):
   `keytool -genkey -v -keystore upload-key.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000`
   Keep the file and passwords safe. Play App Signing holds the real app key, so a lost upload key can be reset through Play support.
3. **Add 4 repository secrets** (Settings → Secrets and variables → Actions):
   `KEYSTORE_BASE64` (output of `base64 -w0 upload-key.jks`, or `certutil -encode` on Windows with the header lines removed), `KEYSTORE_PASSWORD`, `KEY_ALIAS` (`upload`), `KEY_PASSWORD`.
4. **Build the bundle**: Actions → *Play release (AAB)* → *Run workflow*. The signed `.aab` appears under Releases (`play-…`). Version codes rise automatically with each run.
5. **Play Console** (play.google.com/console): create the app (Game, Free), fill in the store listing from `store/listing.md`, and complete the App content questionnaires using the answers in that file. Then upload the `.aab` to *Testing → Internal testing*.
   New personal developer accounts must also run a **closed test with at least 12 testers for 14 days** before *Production* unlocks.
6. *(Optional)* For one-tap releases later, create a Google Cloud service account, give it release access in Play Console → Users and permissions, and save its JSON key as the `PLAY_SERVICE_ACCOUNT_JSON` secret. After that, each workflow run also uploads to Internal testing automatically. (Google requires the very first upload to be done by hand.)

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
