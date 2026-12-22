# Roll & Race

A French-language solo motorcycle championship for Android, iPhone and desktop browsers. Race as a 2026 rider or add a custom 23rd entry. The pixel art, dice mechanics and results are original. This is an independent fan project.

## Download

- [Android APK](https://github.com/TheGenyus/MotoGP/releases/latest/download/roll-and-race.apk) · Signed, with [direct download QR](docs/android.png).
- [iPhone IPA](https://github.com/TheGenyus/MotoGP/releases/latest/download/roll-and-race-unsigned.ipa) · Compiled for arm64, requires Apple signing and provisioning before installation.
- [Play in a browser](https://thegenyus.github.io/MotoGP/) · Hosted by GitHub Pages.

The mobile packages embed the same game and work without a running PC, server or browser tab. They use Android WebView and iOS WKWebView. Saves stay in the installation where they were created.

## Play locally

Use Node.js 20.11 or newer. From the repository root, run `node scripts/serve.mjs` and open [the local game](http://127.0.0.1:4173/). No account, API key or package install is needed to play. Press Ctrl+C to stop the server. This development URL only works on this computer.

Select **Nouvelle carrière**, choose **Créer** or **Grille 2026**, then **Qualifications**. Each weekend includes qualifying, a Sprint and a Grand Prix. Choose your pace and tap **Lancer le dé** for each qualifying attempt and race sector. Change pace before any throw. **Grille** shows the field and recent events. After the first sector, **Stands** offers fresh tyres for the current weather at a cost of 0.95 seconds. It leaves your next throw available. The game respects reduced motion and preserves the existing save keys.

Install before starting a long career. Six automatic saves are local to the current browser or app installation. Clearing site data or removing the app can erase progress. There is no cloud backup.

## Project guide

- [Game design, rules, sources and ideas](docs/design.md)
- [QR installation, releases and signing](docs/installation.md)
- [Contributor instructions](AGENTS.md)

## Development

Run `npm ci --ignore-scripts` for development tools. Then use the commands below.

| Command | Purpose |
| --- | --- |
| `npm start` | Serve the editable web folder on loopback. Set PORT to change the port. |
| `npm test` | Check season simulation, scores, saves, QR and icons. |
| `npm run build` | Assemble the offline app in dist with a revision-specific service worker. |
| `npm run smoke` | Exercise the build in installed Google Chrome, including phone layouts and offline recovery. |
| `npm run art` | Recreate both QR codes and app icons. Check the URLs before committing. |
| `npm run mobile` | Bundle a self-contained game document for both platforms. |
| `npm run android` | Use JDK 17, Android SDK 35, build tools 35.0.0 and the original local signing key to generate the APK. |
| `bash scripts/ios.sh` | Compile and package the unsigned iPhone app on macOS with Xcode using the verified game assets in the APK. |

Game logic and season data live in `web/engine.js` and `web/data.js`. The client renders the interface in `web/app.js` and the original pixel sprites in `web/art.js`. The bundled [Press Start 2P](web/font-license.txt) font uses the SIL Open Font License. No third-party requests are needed during play.

Only the Android signing step needs private material. Keep the original `.signing/roll-and-race.p12` and `.env` backed up privately. The public workflow checks the APK certificate and compares its embedded game to a fresh build before running the iPhone build. The local development server does not install a service worker at its default address.
