# Galaxy Experience Launcher

An independent React + TypeScript web rewrite of the Galaxy Experience Android launcher inspired by the visual language and interaction patterns of One UI. It is not affiliated with Samsung.

## Features
- **Home screen** with live clock and date, selectable device wallpaper with dark scrim overlay, widgets area, Quick panel and Personalise shortcut tiles, Favourites grid (up to 12 pinned apps), folder shortcuts, and a bottom dock.
- **Searchable app drawer** with real-time filtering, adjustable 3 / 4 / 5-column grid density, and long-press (or right-click) to pin/unpin apps to Favourites.
- **Custom named folders** with create, delete, and app membership management persisted locally.
- **Home widgets** picker and live Home widgets (World Clock, Today calendar progress, Quick Note scratchpad, and Device Status) persisted locally.
- **Quick Panel overlay** accessible from the header, dock, or swipe-down gesture on Home, with Wi-Fi / Bluetooth / Sound / Display tiles, Dark mode switch, and settings shortcuts.
- **Notifications screen** matching the original layout with an empty state and an optional in-launcher notification preview toggle.
- **Settings screen** with Dark/Light mode toggle, 3/4/5-column grid selector, wallpaper upload/removal, widget management, notification access preview, and default launcher / system settings notices.
- **Persistent preferences** saved locally in `localStorage` under `galaxy_launcher_preferences`.

## Development
```bash
npm install
npm run dev
```

The dev server runs on `http://0.0.0.0:3000`.

To build for production:
```bash
npm run build
```

## Platform boundaries
Because web browsers cannot access protected Android OS APIs, the following native Android capabilities are represented with local web equivalents or explanatory notices:
- **App launching** (`PackageManager.getLaunchIntentForPackage`) uses a built-in catalog of 20 apps and displays a launch confirmation toast.
- **Widgets** (`AppWidgetHost`) use built-in web widgets rather than installed Android app widget providers.
- **Notification access** (`NotificationListenerService`) offers an optional local preview notification instead of reading device status bar notifications.
- **Default Home role** (`RoleManager.ROLE_HOME`) and **Android system settings** (`Wi-Fi`, `Bluetooth`, `Sound`, `Display`) display informational dialogs explaining that those controls require the native Android build.
