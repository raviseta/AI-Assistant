# Smart Notes Assistant

A small React Native app that turns your notes into a **summary**, **key points** and **action items** using the AI model built into your device. It is meant as a simple, readable example of [Expo AI](https://docs.expo.dev/versions/v59.0.0/sdk/ai/) (`expo-ai`).

> **Beta notice:** this project uses Expo SDK 59, which was in **beta** when it was written (December 2026). `expo-ai` is new in this SDK. APIs and behavior may still change.

## Features

- Type or paste notes, or load a sample with one tap
- Get a summary, key points and action items
- Copy each section separately
- Processing happens on the device: no API keys, no accounts, no cloud AI
- Clear messages when the on-device model is not available
- Cancel a generation or model download that takes too long

## Screenshots

**iOS simulator** (iPhone 18 Pro, iOS 27.3)

| Start screen | Sample note | Summary and key points | Action items |
| --- | --- | --- | --- |
| <img src="docs/screenshots/ios-empty.png" width="240" alt="Empty start screen"> | <img src="docs/screenshots/ios-sample-note.png" width="240" alt="Sample note loaded"> | <img src="docs/screenshots/ios-summary.png" width="240" alt="Summary and key points"> | <img src="docs/screenshots/ios-key-points-actions.png" width="240" alt="Key points and action items"> |

**Android emulator** (Pixel 10, Gemini Nano not available)

<img src="docs/screenshots/android-model-unavailable.png" width="240" alt="Message shown when the model is unavailable">

## Technology stack

- React Native 0.89 with Expo SDK 59 (beta)
- TypeScript
- `expo-ai` for on-device AI
- `expo-clipboard` for copying
- `react-native-safe-area-context` and `@expo/vector-icons` for layout and icons
- `expo-build-properties` to set the Android minimum version

## Prerequisites

- Node.js (tested with 24)
- **iOS:** a Mac with Xcode (tested with 27.3; Expo AI needs 26.4 or later)
- **Android:** Android Studio and an Android SDK

**Expo Go will not work.** `expo-ai` contains native code, so you need a development build. The run commands below create one for you.

## Installation

Run these in the project folder (after cloning or downloading it):

```bash
npm install
```

## Running the app

iOS simulator:

```bash
npm run ios
```

iPhone (not tried yet; choose your device from the list, and set up code signing in Xcode):

```bash
npm run ios -- --device
```

Android phone or emulator (not tried yet):

```bash
npm run android
```

The `npm run` commands above have not been run end to end for this project; see [What has been tested](#what-has-been-tested). The first build takes several minutes. Before running on your own device, you may want to change the `bundleIdentifier` and `package` values in `app.json` from `com.example.smartnotesassistant` to your own.

If iOS setup fails with a `pod deintegrate` or `Encoding::CompatibilityError` message, set a UTF-8 locale and run the command again:

```bash
export LANG=en_US.UTF-8
```

## How Expo AI works in this app

The workflow:

1. You enter notes and tap **Generate Insights**.
2. The app asks whether the on-device model is ready (`prepareAsync` without `allowDownload`, which only checks and can be canceled).
3. If it is, the app sends your notes to the model with a short instruction and a schema (`generateAsync`).
4. The model returns an object with `summary`, `keyPoints` and `actionItems`.
5. The app shows each one in its own card.

All of the AI code is in [`src/ai.ts`](src/ai.ts). The core of it:

```ts
const insightsSchema = schema.object({
  summary: schema.string(),
  keyPoints: schema.array(schema.string()),
  actionItems: schema.array(schema.string()),
});

const result = await generateAsync(notes, {
  instructions: 'Use only information found in the notes…',
  schema: insightsSchema,
});

result.value.summary; // typed as string
```

The schema describes the shape of the answer, so there is no text parsing. It checks the **structure** only, not whether the content is correct.

On Android the model may need a one-time download. The app asks before starting it (`prepareAsync`).

### Project structure

```
App.tsx                    App entry
src/
  NotesScreen.tsx          The single screen
  ai.ts                    Everything that uses expo-ai
  sampleNote.ts            Sample meeting notes
  theme.ts                 Colors
  components/
    Button.tsx
    ResultCard.tsx         One result section with a Copy button
```

## Device and model compatibility

A new enough operating system does **not** guarantee that the model is available. The app checks at runtime.

| Platform | Requirements (from the Expo AI documentation) |
| --- | --- |
| iOS / iPadOS | iOS 26 or later, a device that supports Apple Intelligence, Apple Intelligence turned on, and the model downloaded by the system |
| Android | Android 8 (API 26) or later **and** a device that supports Gemini Nano through Android AICore. Many devices do not. |

This app was not built or designed for web.

### What has been tested

Tested with Expo SDK 59 beta, after regenerating the native projects with `npx expo prebuild --clean`.

On-device AI generation was tested successfully on the iOS simulator.

**iOS simulator** (iPhone 18 Pro, iOS 27.3, on an Apple silicon Mac with macOS 27.3; built with Xcode's build tools and served with `expo start`)

| Check | Result |
| --- | --- |
| App icon on the home screen | Shown |
| Empty-input message, Load Sample, Clear | Worked |
| Summary, key points and action items from the sample note | Generated |
| All three Copy buttons | Copied text matched the section |
| Very long pasted note (about 2,500 sentences) | Failed with the general `ERR_GENERATION_FAILED` message, not the "too long" message. The cause was not confirmed. The sample note worked again afterwards |

**iOS simulator, after adding Cancel** (iPhone 18 Pro, iOS 27.2; built with Xcode 27.2's build tools and served with `expo start`)

| Check | Result |
| --- | --- |
| Generate with no notes | Showed the "Add some notes first" message |
| Summary, key points and action items from the sample note | Generated |
| Cancel during generation | Stopped, kept the notes and showed no error |
| Generate again after canceling | Worked |
| Copy button on the summary | Copied text matched, and the label changed to "Copied" |

An earlier run on an iPhone 17 Pro simulator with iOS 26.5 could not generate (`ERR_GENERATION_FAILED`). My inference is that this is a mismatch between the older simulator and the Mac's model; the Expo documentation does not confirm it.

**Android emulator** (Pixel 10, API 37; built with `./gradlew assembleDebug` and installed with `adb`)

| Check | Result |
| --- | --- |
| Build, install, launch and app icon | Worked |
| Empty-input message, Load Sample, Clear | Worked |
| Generate Insights | Showed "not available on this device (model-unavailable)". The wording has since changed and has not been rechecked on Android |

The app launched and its interface was tested. AI generation has **not** been tested on Android, because Gemini Nano was not available on this emulator.

**Physical devices**

Nothing has been tested on a physical iPhone, iPad or Android device.

**Not tested**

- AI generation and Copy buttons on Android
- The Android model download prompt and progress
- The iOS "model unavailable" messages
- The other model error messages
- Canceling a model download, the two-minute generation timeout, and the "Copy failed" label
- The newer wording of the error messages, and the neutral style for non-error messages
- `npm run ios`, `npm run ios -- --device` and `npm run android`
- Installing from a fresh clone

## Known limitations

- On-device models are small. They can miss details or get things wrong, so check the results.
- One very long test note failed with a general error, and the cause was not confirmed. The app has a "too long" message for context-limit errors, but it did not appear in testing. If generation fails on long notes, try a shorter section.
- Language support depends on the model.
- Keep the app open while it is processing, especially on Android.
- Notes and results are not saved. Closing the app clears them.

## Known vulnerabilities

`npm audit` reports 3 moderate entries (December 2026). They are one dependency chain: `expo@59.0.7` → `@expo/fingerprint@0.23.1` → `minimatch@10.2.6`.

- [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249): possible denial of service
- [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4): incorrect escaping

The same versions come with the untouched Expo template. The only fix npm offers is a breaking downgrade to Expo 52, so it has not been applied. Do not run `npm audit fix --force`. Update when Expo releases a fix.

## License

[MIT](LICENSE). Parts that come from the Expo template are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
