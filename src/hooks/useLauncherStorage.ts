import { useCallback, useEffect, useState } from 'react';
import type { FolderMap, LauncherPreferences, WidgetId } from '../types';
import { AVAILABLE_WIDGETS } from '../data/widgets';

const PREFS_KEY = 'galaxy_launcher_preferences';

const VALID_WIDGET_IDS = new Set<WidgetId>(AVAILABLE_WIDGETS.map((w) => w.id));

const DEFAULT_PREFS: LauncherPreferences = {
  dark: true,
  columns: 4,
  favourites: [],
  folders: {},
  wallpaperUri: null,
  widgetIds: [],
  notificationAccessEnabled: false,
  quickNote: '',
};

function sanitizeColumns(value: unknown): 3 | 4 | 5 {
  if (value === 3 || value === 4 || value === 5) return value;
  return 4;
}

function sanitizeFolders(value: unknown): FolderMap {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const result: FolderMap = {};
  for (const [name, members] of Object.entries(value as Record<string, unknown>)) {
    const trimmed = name.trim();
    if (!trimmed) continue;
    if (Array.isArray(members)) {
      result[trimmed] = Array.from(
        new Set(members.filter((m): m is string => typeof m === 'string' && m.length > 0))
      );
    } else {
      result[trimmed] = [];
    }
  }
  return result;
}

function readPreferences(): LauncherPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<LauncherPreferences>;
    return {
      dark: typeof parsed.dark === 'boolean' ? parsed.dark : DEFAULT_PREFS.dark,
      columns: sanitizeColumns(parsed.columns),
      favourites: Array.isArray(parsed.favourites)
        ? Array.from(new Set(parsed.favourites.filter((f): f is string => typeof f === 'string' && f.length > 0)))
        : [],
      folders: sanitizeFolders(parsed.folders),
      wallpaperUri: typeof parsed.wallpaperUri === 'string' ? parsed.wallpaperUri : null,
      widgetIds: Array.isArray(parsed.widgetIds)
        ? Array.from(
            new Set(
              parsed.widgetIds.filter(
                (id): id is WidgetId => typeof id === 'string' && VALID_WIDGET_IDS.has(id as WidgetId)
              )
            )
          )
        : [],
      notificationAccessEnabled:
        typeof parsed.notificationAccessEnabled === 'boolean'
          ? parsed.notificationAccessEnabled
          : false,
      quickNote: typeof parsed.quickNote === 'string' ? parsed.quickNote : '',
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function useLauncherPreferences() {
  const [prefs, setPrefs] = useState<LauncherPreferences>(() => readPreferences());
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
      setStorageWarning(null);
    } catch {
      setStorageWarning('Browser storage is full. Try choosing a smaller wallpaper image.');
    }
  }, [prefs]);

  useEffect(() => {
    const root = document.documentElement;
    if (prefs.dark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [prefs.dark]);

  const setDark = useCallback((dark: boolean) => {
    setPrefs((prev) => ({ ...prev, dark }));
  }, []);

  const setColumns = useCallback((columns: 3 | 4 | 5) => {
    setPrefs((prev) => ({ ...prev, columns }));
  }, []);

  const toggleFavourite = useCallback((packageName: string) => {
    setPrefs((prev) => {
      const exists = prev.favourites.includes(packageName);
      return {
        ...prev,
        favourites: exists
          ? prev.favourites.filter((p) => p !== packageName)
          : [...prev.favourites, packageName],
      };
    });
  }, []);

  const createFolder = useCallback((rawName: string): boolean => {
    const name = rawName.trim();
    if (!name) return false;
    let created = false;
    setPrefs((prev) => {
      if (Object.prototype.hasOwnProperty.call(prev.folders, name)) return prev;
      created = true;
      return {
        ...prev,
        folders: { ...prev.folders, [name]: [] },
      };
    });
    return created;
  }, []);

  const toggleAppInFolder = useCallback((folderName: string, packageName: string, checked: boolean) => {
    setPrefs((prev) => {
      const current = prev.folders[folderName] ?? [];
      const nextMembers = checked
        ? Array.from(new Set([...current, packageName]))
        : current.filter((p) => p !== packageName);
      return {
        ...prev,
        folders: {
          ...prev.folders,
          [folderName]: nextMembers,
        },
      };
    });
  }, []);

  const deleteFolder = useCallback((folderName: string) => {
    setPrefs((prev) => {
      const next = { ...prev.folders };
      delete next[folderName];
      return { ...prev, folders: next };
    });
  }, []);

  const setWallpaperUri = useCallback((wallpaperUri: string | null) => {
    setPrefs((prev) => ({ ...prev, wallpaperUri }));
  }, []);

  const addWidget = useCallback((id: WidgetId) => {
    setPrefs((prev) =>
      prev.widgetIds.includes(id)
        ? prev
        : { ...prev, widgetIds: [...prev.widgetIds, id] }
    );
  }, []);

  const removeWidget = useCallback((id: WidgetId) => {
    setPrefs((prev) => ({
      ...prev,
      widgetIds: prev.widgetIds.filter((w) => w !== id),
    }));
  }, []);

  const setNotificationAccessEnabled = useCallback((enabled: boolean) => {
    setPrefs((prev) => ({ ...prev, notificationAccessEnabled: enabled }));
  }, []);

  const setQuickNote = useCallback((quickNote: string) => {
    setPrefs((prev) => ({ ...prev, quickNote }));
  }, []);

  return {
    prefs,
    storageWarning,
    setDark,
    setColumns,
    toggleFavourite,
    createFolder,
    toggleAppInFolder,
    deleteFolder,
    setWallpaperUri,
    addWidget,
    removeWidget,
    setNotificationAccessEnabled,
    setQuickNote,
  };
}
