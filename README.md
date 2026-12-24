<div align="center">

<img src="android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png" width="96" alt="">

# PUSH

**About 15 minutes of training a day: push-ups one day, dumbbells the next.**

🇬🇧 English · [🇵🇱 Polski](README.pl.md)

[![CI](https://github.com/pi0trdotsys/Push-Pal/actions/workflows/ci.yml/badge.svg)](https://github.com/pi0trdotsys/Push-Pal/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/pi0trdotsys/Push-Pal)](https://github.com/pi0trdotsys/Push-Pal/releases/latest)
![Android 7+](https://img.shields.io/badge/Android-7%2B-3DDC84?logo=android&logoColor=white)
[![License](https://img.shields.io/github/license/pi0trdotsys/Push-Pal)](LICENSE)

[**Download**](https://github.com/pi0trdotsys/Push-Pal/releases/latest) · [Changelog](CHANGELOG.md) · [Report a problem](https://github.com/pi0trdotsys/Push-Pal/issues)

</div>

PUSH is a personal training plan for people who want to move every day without a gym. It says what to do today, leads you through the sets and breaks, and suggests a slightly bigger goal once the last workouts felt easy. Everything works offline, without an account and without an AI model. It runs on Android and in a browser.

## Screenshots

| Today | Workout | Progress | Plan |
| --- | --- | --- | --- |
| <img src="docs/screenshots/en/today.png" width="180" alt="Today: 60 push-ups in five sets and the rhythm of the week"> | <img src="docs/screenshots/en/workout.png" width="180" alt="Workout: animated push-up diagram, 8 of 12 reps done"> | <img src="docs/screenshots/en/progress.png" width="180" alt="Progress: the last 7 days and a suggested new goal"> | <img src="docs/screenshots/en/plan.png" width="180" alt="Plan: push-up goal and calendar export"> |

The pictures show sample data.

## Features

- **Push-ups every other day**: 5 sets matched to the ability you declare. On the days between: dumbbells for shoulders, biceps and triceps, 2 sets each.
- **Weekend activity if you like**: elliptical, running, hiking or cycling, with time logging.
- **Instructions for every exercise**: an animated diagram, start and end positions, technique step by step, the number of reps and a link to a full demonstration.
- **Reps counted by hand or by the phone**: enter and correct them yourself, or let an Android phone count push-ups with its proximity sensor or magnetometer.
- **Nothing gets lost**: progress is saved on every change and every 5 seconds of a workout, so you can continue after a crash. Export and import a JSON backup whenever you want.
- **Goals that grow with you**: after three comparable workouts the app suggests a small change. Nothing changes until you accept it.
- **Home-screen widget on Android**: today's workout, goal and time, in any size you give it.
- **Calendar export**: today's workout in the phone's calendar, or the next 30 days as an `.ics` file.
- **Polish and English**: the app and its widget follow the language of the phone, or the one you pick at the end of the Plan tab.
- **Updates from inside the Android app**: it finds a new version, lists everything that changed and installs it once you confirm. It never interrupts a workout.

## Getting started

### Install

1. On a phone with Android 7.0 or newer, download the `.apk` file from the [latest release](https://github.com/pi0trdotsys/Push-Pal/releases/latest).
2. Open it and allow installation from this source when Android asks.
3. Look for **Push Pal** among your apps.

### Update

The app takes new versions from this repository's [releases](https://github.com/pi0trdotsys/Push-Pal/releases). It looks for them when you open it, at most every 6 hours. About once a day it also checks in the background, even if you never open it, and sends one notification per version, with the list of changes and an **Update** button. A switch in the **Updates** section turns the notifications off. Before installing, it checks that the file is exactly the one published here, is newer and is signed with the same key. Your data stays. You can also check by hand and read the history of changes under **Updates** at the end of the Plan tab.

Version 1.0.0 cannot do this yet: take the next version from the release page yourself.

### Build from source

```bash
npm ci
npm run dev:mobile       # the app in a browser, as on the phone
npm run build:mobile     # static build for the phone, in dist-mobile/
npm run dev              # web version, rendered on the server
npm run build            # production build of the web version
```

Android also needs JDK 21 and the Android SDK (compileSdk 36):

```bash
npm run android          # mobile build and Capacitor sync
cd android
./gradlew assembleDebug  # on Windows: .\gradlew.bat assembleDebug
```

The APK appears in `android/app/build/outputs/apk/debug/app-debug.apk`. `npm run android:apk` runs all these steps at once. If it should use a JDK other than your system's, add `java.home=` to `android/local.properties`.

## Daily rhythm

- Push-ups every other day, 5 sets. Between them dumbbells: shoulders, biceps and triceps, 2 sets each.
- 10 reps per dumbbell set by default, adjustable from 6 to 15.
- 2 minutes of warm-up, controlled reps, breaks fitted to about 15 minutes, 1 minute of cool-down. This is an estimate of time, not a limit.
- You can set a rest day by hand in Plan. There are no penalties and no catching up.
- At the weekend: optional elliptical, running, hiking or cycling with time logging.

## Workout and data

**Exercises.** Animations and descriptions are part of the app and work offline; only the external demonstrations need the internet. The app respects the system setting that limits animations.

**Counting.** By hand you enter or correct the reps and the weight of one dumbbell; for two-handed arm extensions you use one dumbbell. Automatic counting is an option on Android and only for push-ups: with the proximity sensor, or with the magnetometer and a suitable magnetic accessory. The threshold uses its own scale, not millimetres. You can test the sensor in Plan. The browser never simulates push-ups you have not done.

**Saving.** After you leave the app or open it again, the workout is paused. After a crash you get back the time up to the last save. Every set has to be confirmed. Ending early keeps what you did, and the same workout is never saved twice.

**Backup.** Export and import are in Plan. On Android the export opens the system save window, so the file stays where you put it even after the app is uninstalled; in a browser it is a normal download. An import replaces your data only after you confirm it. The history has no limit of 60 workouts, and files from version 1 of the format keep their history.

**Damaged data.** The saved state (`push-pal:state:v2`) is checked with Zod. A damaged record is copied to `push-pal:recovery:<timestamp>` when storage can be written, the old version 1 record stays available, and the app warns you when it has no access to storage.

## Progress

Push-ups, dumbbells and other activities are counted separately, for the last 7 days and as a history of sets. After three comparable workouts the app suggests a small change of the goal, which you have to accept. The next suggestion needs results for the current goal. Saved workouts and days you changed by hand are never rewritten. The app does not comment on pace or technique, because it does not measure them.

## Android widget

The widget shows the kind of workout, the goal, the time and a start or resume button; when it is large, also the weekly total. The smallest size is 100 × 80 dp. On Android 12 and newer it switches between ready layouts, older versions use the size given by the launcher. Tapping it opens the preparation screen and does not start the counter by itself.

It works with the app closed: the app leaves its data in SharedPreferences (`TrainingWidgetPlugin`), and `TrainingWidgetProvider` reads it. It refreshes after every save, about every 30 minutes, and after a change of date, time or time zone. Android may delay that. When the saved plan ends, the widget works out the next days from the start of the rhythm and your goals.

## Phone calendar

Choose the time of your workout in Plan, under **Phone calendar**.

- **Android**: adding today's workout opens the system event editor, where you check the time and the reminder and save it. The app does not ask for access to your calendar.
- **Browser**: the event is downloaded as an `.ics` file.
- **30 days**: an `.ics` file with dates, exercises, sets, reps and breaks, without the rest days you set by hand. Android opens the share menu.
- **Reminder**: 15 minutes earlier, if you want. It is written into the `.ics` file; in the system editor check it yourself.

This is an export, not synchronisation: later changes of the plan do not change events you already have. Times in the file are local to the calendar that imports it.

## Exercise sources

The descriptions and diagrams are our own. They were prepared with these references:

- [ACE - Lateral Raise](https://www.acefitness.org/resources/everyone/exercise-library/26/lateral-raise/)
- [Catalyst Athletics - Hammer Curl](https://www.catalystathletics.com/exercise/841/Hammer-Curl/)
- [ACE - Triceps Extension](https://www.acefitness.org/resources/everyone/exercise-library/74/triceps-extension/)
- [ACE - Push-up](https://www.acefitness.org/resources/everyone/exercise-library/41/push-up/)

The diagrams are simplified. Full demonstrations are linked next to each exercise.

## Privacy

Your workouts stay on your device. There is no account and no server of ours. The app goes online only for:

- **Google Fonts**, for its typeface,
- **GitHub**, on Android, for the public list of releases and a new version,
- **exercise demonstrations**, when you tap a link to one.

## Tech stack

- React 19, TypeScript, TanStack Start and Router, Tailwind CSS 4, Vite
- Zod for checking saved data
- Capacitor 8 with a native Android part in Java, JDK 21, compileSdk 36

## Development

```bash
npm test                 # training logic and texts in both languages, tests/
npm run typecheck
npm run lint
```

The screens and logic in `src/` are shared. The web version is rendered on the server, the phone gets a static build that starts in `src/mobile-main.tsx`.

The texts of the app are in `src/lib/i18n/messages.ts`, those of the widget in `res/values` and `res/values-pl`. A text missing in one language, or written outside these files, fails the tests.

Before a release, check on a phone: both sensors and a phone without them, leaving the app and killing it, resuming, a small, wide and tall widget, a change of date, starting from the widget, the calendar editor and importing the `.ics` file. The JavaScript tests do not replace this.

The project is connected to [Lovable](https://lovable.dev): do not rewrite its published Git history (see [AGENTS.md](AGENTS.md)).

## Project status

Active. Built, installed and tested on a Xiaomi phone with Android 16; the tests found a calendar date bug, which is fixed. The [report](docs/testing/android-device-2026-11-08.md) lists what was checked.

## License

MIT, see [LICENSE](LICENSE).
