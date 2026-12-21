# Galaxy Experience Launcher

A free-first native Android launcher inspired by the visual language and interaction patterns of Samsung Galaxy One UI. This is an independent implementation and is not affiliated with Samsung.

## Included in the initial source
- Native Kotlin + Jetpack Compose Android application.
- Registers as an Android Home launcher and requests the Home role.
- Discovers and launches installed apps.
- Searchable app drawer.
- Launcher home screen with responsive Compose layout foundations.
- Custom in-app Quick Panel.
- Dark/light launcher appearance toggle.
- Launcher settings page and shortcut to real Android Settings.
- Phone and tablet layout foundations.

## Build locally
1. Install Android Studio and use its bundled JDK.
2. Open this repository as a project.
3. Allow Gradle sync and install Android SDK Platform 35 when prompted.
4. Connect an Android device or start an emulator.
5. Run the `app` configuration.
6. In Android's prompt, select Galaxy Experience as the default Home app.

## Build an APK
In Android Studio choose **Build → Build Bundle(s) / APK(s) → Build APK(s)**. The debug APK is normally created at `app/build/outputs/apk/debug/app-debug.apk`.

## Important Android limitations
A third-party launcher cannot replace Samsung firmware or protected Android system UI. This project supplies its own launcher screens and in-app Quick Panel. The initial Quick Panel uses supported Settings shortcuts rather than silently changing protected radio/system states. The real notification shade, lock screen, system navigation and Recents remain controlled by Android/the device manufacturer.

Not yet implemented: draggable/persistent home layouts, widgets, folders, notification listener, full gesture engine, wallpaper picker, advanced icon packs and per-device QA.

## Compatibility
- Minimum Android API: 26 (Android 8.0)
- Compile / target SDK: 35
- Intended for portrait, landscape, phones and tablets.

## Project structure
- `app/src/main/java/com/galaxyexperience/launcher/MainActivity.kt`: launcher UI and behaviour
- `app/src/main/AndroidManifest.xml`: Android launcher registration
- `app/build.gradle.kts`: Android and Compose dependencies
- `.github/workflows/android.yml`: automated debug APK build

## Intellectual property
The project uses its own name and code. Samsung proprietary assets, system applications, fonts and source code are not included. The goal is a close functional inspiration, not an impersonation or firmware clone.
