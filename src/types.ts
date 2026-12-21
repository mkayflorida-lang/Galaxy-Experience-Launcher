export type LauncherPage = 'Home' | 'Apps' | 'Notifications' | 'Settings';

export type AppIconName =
  | 'globe'
  | 'calculator'
  | 'calendar'
  | 'camera'
  | 'clock'
  | 'compass'
  | 'users'
  | 'folder'
  | 'image'
  | 'mail'
  | 'map-pin'
  | 'message-square'
  | 'music'
  | 'notebook'
  | 'phone'
  | 'settings'
  | 'shopping-bag'
  | 'check-square'
  | 'mic'
  | 'cloud-sun';

export interface AppEntry {
  title: string;
  packageName: string;
  icon: AppIconName;
  tint: string;
  category: string;
}

export interface LauncherNotification {
  key: string;
  packageName: string;
  title: string;
  body: string;
  timestamp: number;
}

export type WidgetId =
  | 'clock_world'
  | 'calendar_agenda'
  | 'quick_note'
  | 'device_overview';

export interface WidgetDefinition {
  id: WidgetId;
  title: string;
  provider: string;
  description: string;
}

export type FolderMap = Record<string, string[]>;

export interface LauncherPreferences {
  dark: boolean;
  columns: 3 | 4 | 5;
  favourites: string[];
  folders: FolderMap;
  wallpaperUri: string | null;
  widgetIds: WidgetId[];
  notificationAccessEnabled: boolean;
  quickNote: string;
}

export interface NoticeDialogState {
  title: string;
  message: string;
  detail?: string;
}
