# BedrockForge Mobile

Android-first, offline-capable Minecraft Bedrock entity authoring studio built with TypeScript, Vite, Blockly, Three.js and Capacitor.

## Included
- Warm-light Day and soft-dark Night themes, persisted locally and initially synced from system preference.
- Entity identity editor and custom entity property guardrail (maximum 32).
- Blockly visual behavior workspace with events, movement, world checks and state blocks; workspace persistence.
- TypeScript compiler producing starter Bedrock entity JSON, animation JSON, animation-controller JSON and Minecraft Script API JavaScript output.
- `.mcaddon` and individual `.mcpack` ZIP export with generated UUIDs, manifests, DEFLATE compression, and a bundled `pack_icon.png` in each pack.
- Custom BedrockForge Android launcher icon (legacy density icons plus adaptive icon resources), installed automatically during the APK workflow.
- Three.js low-power proxy viewport; render loop pauses while the document is backgrounded.
- Project JSON import/export and browser-download fallback.
- GitHub Actions workflow building and uploading a debug APK; optional release signing via repository secrets.

## Requirements
- Node.js 22+
- Java 21 (for Android builds)
- Android SDK is installed by the GitHub-hosted runner's Android environment.

## Run locally
```bash
npm install
npm run typecheck
npm test
npm run dev
```

## Build Android
```bash
npm install
npm run build
npx cap add android
node scripts/install-android-icons.mjs
npx cap sync android
cd android
./gradlew assembleDebug
```
The APK is created at `android/app/build/outputs/apk/debug/app-debug.apk`.

## GitHub Actions
1. Create an empty GitHub repository and upload these files.
2. Commit and push to `main`, or run **Build Android APK** manually from Actions.
3. Download the `bedrockforge-debug-apk` artifact from the workflow run.

Optional release signing secrets:
- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

The workflow always builds the debug APK. The release step runs only when all four secrets exist. Keep signing secrets private. There is currently no committed npm lockfile, so CI uses `npm install` and dependency versions within the declared semver ranges may move over time; commit a generated `package-lock.json` and switch CI to `npm ci` when you want reproducible dependency installs. Upload the contents of this project folder to the repository root (so `.github/workflows/build-apk.yml` is at the repository root), not as an extra nested folder.

## Important scope and compatibility notes
This is a complete runnable project foundation, not a claim of full parity with Minecraft's entire add-on specification. Generated entity JSON and Script API output are starter templates. Review them against the exact Bedrock version and stable/beta API modules you target. The visual Blockly workspace currently saves and restores blocks, but it is not connected to the project rule model or exported Script API code. Its sample generators emit comments only, so changing Blockly blocks does not currently change the exported behavior. The animation generator emits a simple idle bob and speed-reactive expression; terrain-reactive UI is reserved but not yet compiled into a terrain sensor. The resource pack does not yet include a client-entity definition, geometry, materials, or textures, so it is not a complete renderable custom entity pack.

The 3D view is a lightweight proxy model, not a Bedrock renderer or imported geometry inspector. Real-time in-game simulation is not included.

Android storage uses Capacitor's WebView file input and download behavior as a reliable baseline. On Android, file chooser/download handling depends on WebView and host OS integration; a dedicated native Storage Access Framework plugin is still required for a fully native folder-tree picker. Do not describe the current browser download as a completed SAF implementation.

## Project layout
```text
src/
  blocks.ts          Blockly custom blocks and generators
  compiler.ts        JSON/Molang/Script starter compiler and guardrails
  exporter.ts        UUID manifests and mcpack/mcaddon packaging
  model.ts           Typed project model
  viewport.ts        Three.js low-power preview
  main.ts            Responsive mobile UI and local persistence
  compiler.test.ts   Compiler guardrail tests
assets/
  pack_icon.png      Default icon included in exported packs
resources/
  icon.png           High-resolution BedrockForge application icon
android-res/         Android launcher icon resources
scripts/
  install-android-icons.mjs  Copies launcher icons into the generated Android project
.github/workflows/
  build-apk.yml      APK CI
```
