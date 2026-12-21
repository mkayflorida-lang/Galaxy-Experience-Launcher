# Galaxy Experience Launcher

An independent, free-first native Android launcher inspired by the visual language and interaction patterns of Samsung Galaxy One UI. It is not affiliated with Samsung and does not replace device firmware.

## Implemented
- Native Kotlin + Jetpack Compose Android Home launcher.
- Default Home role request and installed-app discovery/launch.
- Searchable app drawer.
- Persistent favourite app pins.
- Persistent named folders with app membership editing.
- Home clock/date, selectable wallpaper, dark/light mode.
- Adjustable 3/4/5-column app drawer grid.
- Swipe down for the in-app Quick Panel; swipe up for All apps.
- Animated page transitions.
- Android AppWidgetHost integration: open the system widget picker, add compatible installed-app widgets to the launcher home page, and restore saved widget IDs.
- Optional Android NotificationListenerService integration and an in-launcher notification list after the user explicitly enables notification access.
- Shortcuts to protected Android settings for Wi-Fi, Bluetooth, sound, display and notification access.
- Responsive Compose-based layouts for phones and tablets.

## Install/build
1. Open this repository in Android Studio.
2. Use JDK 17 and install Android SDK Platform 35.
3. Sync Gradle and run the `app` configuration on an Android 8.0+ device/emulator.
4. Choose Galaxy Experience Launcher when Android asks for the default Home app.
5. To install the debug APK built by GitHub, open the repository's **Actions** tab, select the latest **Android Debug APK** workflow run, and download the `Galaxy-Experience-Launcher-debug-apk` artifact after it succeeds.

## User permissions and privacy
- Wallpaper access uses Android's system document picker and persisted URI permission.
- Notification content is only read after the user enables this launcher in Android's Notification access settings. The service displays notifications locally in the launcher and does not upload them.
- Widget providers are installed apps; widget content and their own permissions are controlled by Android and each provider.
- Wi-Fi, Bluetooth and other protected system controls are handed off to Android Settings. This launcher does not bypass Android's security restrictions.

## Platform boundaries / remaining work
Third-party launchers cannot replace the manufacturer's protected lock screen, notification shade, system navigation, or Recents implementation. This project provides its own in-app Quick Panel and notification list instead.

Not yet implemented: true drag-and-drop icon placement/reordering across home pages, resizable/movable widget layout editing, custom icon packs, advanced user-configurable gesture mappings, edge-panel multitasking, and full physical-device QA across different OEMs/tablets. Widget provider configuration flows vary by Android version and provider and still need broad device testing. Do not treat these as completed.

## Technical
- Minimum Android API 26 (Android 8.0)
- Compile/target SDK 35
- Kotlin, Jetpack Compose, Material 3
- Preferences and selected wallpaper/widget IDs are stored locally on device.

Samsung trademarks and proprietary assets, fonts, apps and firmware are not included.
