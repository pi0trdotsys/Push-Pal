# PUSH (Push-Pal)

**Minimalist push-up counter using the phone's Hall sensor · Minimalistyczny licznik pompek korzystający z czujnika Halla w telefonie**

🇬🇧 English · [🇵🇱 Polski](README.pl.md)

[![License](https://img.shields.io/github/license/pi0trdotsys/Push-Pal)](LICENSE) [![CI](https://github.com/pi0trdotsys/Push-Pal/actions/workflows/ci.yml/badge.svg)](https://github.com/pi0trdotsys/Push-Pal/actions/workflows/ci.yml)

A personal training plan app (React + TypeScript), available as a web app and as an Android app (Capacitor). Workouts work offline; no account or AI model is required.

## Screenshots

| Today | Session | Plan |
| --- | --- | --- |
| <img src="docs/screenshots/dzis-v2.jpg" width="230" alt="Today screen" /> | <img src="docs/screenshots/sesja.png" width="230" alt="Training session screen" /> | <img src="docs/screenshots/plan.png" width="230" alt="Plan screen" /> |

## Features

- Push-ups every other day: 5 sets matched to your declared ability; dumbbell work (shoulders, biceps, triceps, 2 sets each) in between.
- Optional weekend activity (elliptical, running, hiking or cycling) with time logging.
- Every exercise has its own animated SVG diagram, start/end positions, step-by-step instructions, rep count and a link to a full demonstration. Animations and descriptions work offline; respects the reduced-motion preference.
- Manual mode for entering or correcting reps and dumbbell weight; optional automatic push-up counting on Android (proximity sensor or magnetometer with a suitable magnetic accessory).
- Progress is saved on every change and every 5 seconds of an active session; crash recovery, idempotent session saving, JSON export/import.
- Local analysis of the last 7 days and set history; a small goal change is suggested after three comparable sessions and always requires your acceptance.
- Native Android home-screen widget (resizable, responsive layouts on Android 12+).
- Calendar export: system event editor on Android, `.ics` download on web, 30-day `.ics` export.
- Updates from inside the Android app: it finds a new version in this repository's releases on GitHub, lists everything that changed and installs it once you confirm. It never interrupts a workout.

## Tech stack

- React 19, TypeScript, TanStack Start / Router, Tailwind CSS 4, Vite
- Zod (state validation)
- Capacitor 8 with a native Android shell (Java), JDK 21, compileSdk 36
- Tests: `tests/training.test.mjs` (`npm test`)

## Getting started

```powershell
npm ci
npm run dev:mobile
npm test
npm run typecheck
npm run lint
npm run build:mobile
npm run build
```

`npm run dev` runs the web SSR variant. The static mobile build goes to `dist-mobile/`. Android needs JDK 21 and the Android SDK (compileSdk 36):

```powershell
npm run android
cd android
.\gradlew.bat assembleDebug
```

APK: `android/app/build/outputs/apk/debug/app-debug.apk`. A prebuilt APK is available from [Releases](https://github.com/pi0trdotsys/Push-Pal/releases/latest).

Before releasing to a phone, check: both sensors (including a missing sensor), going to background and process kill, resuming, small/wide/tall widget, date change, start from the widget, the calendar editor and ICS import. JavaScript tests do not replace these device tests.

## Project status

Active

## License

MIT - see [LICENSE](LICENSE)

---

## Daily rhythm

- Push-ups every other day: 5 sets matched to your declared ability.
- Between push-up days, dumbbells: shoulders, biceps and triceps, 2 sets each.
- 10 reps per dumbbell set by default, adjustable from 6 to 15.
- 2 min warm-up, controlled reps, rests fitted to a budget of about 15 min, 1 min cool-down. This is a time estimate, not a session limit.
- A rest day can be set manually in Plan; no penalties and no catching up on missed days.
- Optional weekend elliptical, running, hiking or cycling with time logging.

## Session and data

Every exercise has its own animated SVG diagram, a Start/End position, step-by-step instructions, a rep count and a link to a full demonstration. Animations and descriptions are stored in the app and work offline; external material requires internet. The reduced-motion preference is respected.

In manual mode you enter or correct the completed reps and the weight of one dumbbell. For two-handed arm extensions you use one dumbbell. Automatic push-up counting is an Android option: the proximity sensor or a magnetometer with a suitable magnetic accessory. The threshold is on an arbitrary scale, not a measurement in millimetres. You run the sensor test in Plan. The browser has no simulation that counts fictional push-ups.

Progress is saved on every change and every 5 seconds of an active session. After going to the background or reopening the app, the workout is paused. A crash restart recovers time up to the last save point. Sets require explicit confirmation. Finishing early keeps the partial result. Session saving is idempotent by identifier.

The `push-pal:state:v2` state is validated by Zod. A v1 import keeps the history; the old save remains available. History has no 60-session limit. JSON export and import are in Plan. On Android the export opens the system save dialog, so the file stays where you put it even after the app is uninstalled; in the browser it is a regular download. An import replaces data only after confirmation in the app. A corrupted record is copied to the key `push-pal:recovery:<timestamp>` if storage is writable. No storage access shows a warning.

## Progress

Local analysis separates push-ups, dumbbells and extra activities. It shows data from the last 7 days and the set history. After three comparable sessions it proposes a small goal change that needs your acceptance. Saved sessions and manually changed days are not rewritten. The next proposal requires results for the current goal. We do not generate observations about pace or technique without measurement data.

## Android widget

The native `TrainingWidgetProvider` supports resizing in both directions. On Android 12+ it provides a set of responsive layouts; older versions use the sizes given by the launcher. Minimum area: 100 × 80 dp. It shows the workout type, goal, time, a start/resume option and, on a large area, the weekly total. Tapping it leads to workout preparation; it does not start the counter on its own.

Data is passed to SharedPreferences by `TrainingWidgetPlugin`. The widget reads it even when the app is closed. It refreshes after saves, on system request about every 30 min, and after a date/time/time-zone change. The system may delay the refresh. After the end of the saved window the widget computes the following days from the rhythm start and goals.

## Phone calendar

Plan → Calendar: choose a local workout time.

- Android: "Add today's workout" opens the system event editor. The user checks the time and reminder and saves the event. The app does not request read or write access to the calendar.
- Web: downloads the event as an `.ics` file.
- The 30-day `.ics` export contains dates, exercise types, sets, reps and rests; it skips manually set rest days. Android opens the share sheet.
- An optional reminder 15 min earlier is written into the ICS export. In the native editor, check its setting.
- This is an export, not synchronisation. Later plan changes do not change existing events. ICS times are local in the importing calendar.

## Sources for technique descriptions

The own descriptions and diagrams were prepared with reference to:

- [ACE - Lateral Raise](https://www.acefitness.org/resources/everyone/exercise-library/26/lateral-raise/)
- [Catalyst Athletics - Hammer Curl](https://www.catalystathletics.com/exercise/841/Hammer-Curl/)
- [ACE - Triceps Extension](https://www.acefitness.org/resources/everyone/exercise-library/74/triceps-extension/)
- [ACE - Push-up](https://www.acefitness.org/resources/everyone/exercise-library/41/push-up/)

The diagrams are simplified; full demonstrations are linked at the exercises.

## Lovable

The project stays consistent with the existing split: shared routes and logic, web SSR and a static Android shell. Do not rewrite the published Git history of a project connected to Lovable (see AGENTS.md).

## Verification on a phone

The app was built, installed and tested on a Xiaomi running Android 16. Device tests pass; a calendar date bug found by them was fixed. [Detailed report and test scope](docs/testing/android-device-2026-11-08.md). The optional `java.home=` in `android/local.properties` points to a JDK for `npm run android:apk`, without changing global Java settings.
