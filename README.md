# Galaxy Experience Launcher

A free-first native Android launcher inspired by the visual language and interaction patterns of Samsung Galaxy One UI. This is an independent implementation and is not affiliated with Samsung.

## Current implementation
- Native Kotlin + Jetpack Compose Android launcher.
- Requests Android's default Home role.
- Discovers and launches installed apps.
- Searchable app drawer.
- Persistent favourite app pins using on-device preferences.
- Persistent custom folder names and folder navigation.
- Home-screen clock and date.
- User-selected wallpaper image with persisted URI permission.
- Dark/light appearance preference.
- Adjustable app drawer grid density (3, 4 or 5 columns).
- Swipe down on Home to open the in-app Quick Panel.
- Swipe up on Home to open the app drawer.
- Animated transitions between launcher pages.
- Shortcuts to Android notification access settings and system Settings.
- Responsive Compose layouts intended for phones and tablets.

## Build locally
1. Install Android Studio and use its bundled JDK.
2. Open this repository as a project.
3. Allow Gradle sync and install Android SDK Platform 35 when prompted.
4. Connect an Android device or start an emulator.
5. Run the `app` configuration.
6. In Android's prompt, select Galaxy Experience as the default Home app.

## Build an APK
GitHub Actions builds a debug APK on pushes to `main`. Open the repository's **Actions** tab, select the latest **Android Debug APK** run, and download the `Galaxy-Experience-Launcher-debug-apk` artifact after the run succeeds.

## Important platform limitations and remaining work
A third-party launcher cannot replace Samsung firmware or protected Android system UI. The real notification shade, lock screen, system navigation and Recents remain controlled by Android/the device manufacturer.

The Quick Panel currently opens Android Settings for protected Wi-Fi, Bluetooth, sound and display controls; it does not silently toggle system radios. The notification settings row opens Android's notification-listener access page, but a notification-listener service and in-launcher notification centre are not yet implemented. Widget hosting, drag-and-drop icon positioning, folder membership editing, icon packs, advanced gesture customisation, live widget resizing, and per-device QA are also still outstanding. The current folder UI stores folder names but does not yet let the user assign apps to them. These items must not be mistaken for completed functionality.

## Compatibility
- Minimum Android API: 26 (Android 8.0)
- Compile/target SDK: 35
- Intended for portrait, landscape, phones and tablets. Actual layouts and device behaviour still require testing on physical devices.

## Intellectual property
The project uses its own name and code. Samsung proprietary assets, system applications, fonts and source code are not included. The goal is a close functional inspiration, not an impersonation or firmware clone.
