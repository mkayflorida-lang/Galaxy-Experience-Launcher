import { useCallback, useEffect, useRef, useState } from 'react';
import { Settings, SlidersHorizontal } from 'lucide-react';
import { CATALOG_APPS } from './data/apps';
import { AVAILABLE_WIDGETS } from './data/widgets';
import { useLauncherPreferences } from './hooks/useLauncherStorage';
import type {
  AppEntry,
  LauncherNotification,
  LauncherPage,
  NoticeDialogState,
  WidgetId,
} from './types';
import { HomePage } from './components/HomePage';
import { AppsPage } from './components/AppsPage';
import { NotificationsPage } from './components/NotificationsPage';
import { SettingsPage } from './components/SettingsPage';
import { QuickPanel } from './components/QuickPanel';
import {
  CreateFolderDialog,
  ManageFolderDialog,
  NoticeDialog,
  WidgetPickerDialog,
} from './components/Dialogs';

const SAMPLE_NOTIFICATIONS: LauncherNotification[] = [
  {
    key: 'preview-calendar-1',
    packageName: 'com.galaxyexperience.calendar',
    title: 'Galaxy Experience preview',
    body: 'Notification access is simulated in the web launcher. On Android, active status bar notifications appear here.',
    timestamp: Date.now(),
  },
];

export default function App() {
  const {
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
  } = useLauncherPreferences();

  const [page, setPage] = useState<LauncherPage>('Home');
  const [query, setQuery] = useState('');
  const [quickOpen, setQuickOpen] = useState(false);
  const [activeFolder, setActiveFolder] = useState<string | null>(null);
  const [showFolderDialog, setShowFolderDialog] = useState(false);
  const [showManageFolder, setShowManageFolder] = useState(false);
  const [showWidgetPicker, setShowWidgetPicker] = useState(false);
  const [notifications, setNotifications] = useState<LauncherNotification[]>([]);
  const [notice, setNotice] = useState<NoticeDialogState | null>(null);
  const [noticeAction, setNoticeAction] = useState<{ label: string; onClick: () => void } | undefined>(undefined);
  const [toast, setToast] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dragStartYRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 10_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (prefs.notificationAccessEnabled && notifications.length === 0) {
      setNotifications(SAMPLE_NOTIFICATIONS);
    }
    if (!prefs.notificationAccessEnabled) {
      setNotifications([]);
    }
  }, [prefs.notificationAccessEnabled]);

  useEffect(() => {
    if (storageWarning) {
      setNotice({
        title: 'Storage limit reached',
        message: storageWarning,
      });
      setNoticeAction(undefined);
    }
  }, [storageWarning]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2400);
  }, []);

  const handleToggleFavourite = useCallback(
    (packageName: string) => {
      const app = CATALOG_APPS.find((a) => a.packageName === packageName);
      const isPinned = prefs.favourites.includes(packageName);
      toggleFavourite(packageName);
      if (app) {
        showToast(
          isPinned ? `Unpinned ${app.title} from Favourites` : `Pinned ${app.title} to Favourites`
        );
      }
    },
    [prefs.favourites, toggleFavourite, showToast]
  );

  const handleLaunchApp = useCallback(
    (app: AppEntry) => {
      if (app.packageName === 'com.android.settings') {
        setPage('Settings');
        return;
      }
      showToast(`Launching ${app.title} (${app.packageName})`);
    },
    [showToast]
  );

  const handleCreateFolder = useCallback(
    (name: string) => {
      const ok = createFolder(name);
      if (ok) {
        setActiveFolder(name);
        setPage('Apps');
        showToast(`Created folder "${name}"`);
      }
    },
    [createFolder, showToast]
  );

  const handleDeleteFolder = useCallback(
    (name: string) => {
      deleteFolder(name);
      if (activeFolder === name) {
        setActiveFolder(null);
      }
      showToast(`Deleted folder "${name}"`);
    },
    [activeFolder, deleteFolder, showToast]
  );

  const handleWallpaperChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select an image file');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setWallpaperUri(reader.result);
        showToast('Wallpaper updated');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleToggleWidget = (id: WidgetId) => {
    if (prefs.widgetIds.includes(id)) {
      removeWidget(id);
    } else {
      addWidget(id);
    }
  };

  const handleOpenAndroidSettings = (label: string) => {
    setQuickOpen(false);
    setNotice({
      title: label,
      message:
        'Protected Android system controls (Wi-Fi, Bluetooth, sound, and display) cannot be opened from a web browser. On Android devices, Galaxy Experience hands these off to system Settings.',
    });
    setNoticeAction(undefined);
  };

  const handleOpenNotificationAccess = () => {
    const nextEnabled = !prefs.notificationAccessEnabled;
    setNotice({
      title: 'Notification access',
      message:
        'Browser apps cannot bind to Android’s NotificationListenerService. You can toggle an in-launcher notification preview locally to test the Notifications screen.',
      detail: prefs.notificationAccessEnabled
        ? 'Notification preview is currently enabled.'
        : 'Notification preview is currently disabled.',
    });
    setNoticeAction({
      label: nextEnabled ? 'Enable preview' : 'Disable preview',
      onClick: () => {
        setNotificationAccessEnabled(nextEnabled);
        setNotice(null);
        setNoticeAction(undefined);
        showToast(
          nextEnabled ? 'Notification preview enabled' : 'Notification preview disabled'
        );
      },
    });
  };

  const handleSetDefaultLauncher = () => {
    setNotice({
      title: 'Set as default launcher',
      message:
        'Setting Galaxy Experience as the device Home app requires Android’s RoleManager (ROLE_HOME) on an installed APK. In the browser, your preferences, favourites, folders, and widgets are saved locally.',
    });
    setNoticeAction(undefined);
  };

  // Vertical swipe gestures on Home mirroring MainActivity.kt (threshold: 65px)
  const handleTouchStart = (e: React.TouchEvent) => {
    if (page !== 'Home' || quickOpen) return;
    dragStartYRef.current = e.touches[0]?.clientY ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (page !== 'Home' || quickOpen || dragStartYRef.current === null) return;
    const endY = e.changedTouches[0]?.clientY ?? dragStartYRef.current;
    const distance = endY - dragStartYRef.current;
    dragStartYRef.current = null;
    if (distance > 65) {
      setQuickOpen(true);
    } else if (distance < -65) {
      setPage('Apps');
      setQuery('');
      setActiveFolder(null);
    }
  };

  const hasWallpaper = page === 'Home' && Boolean(prefs.wallpaperUri);

  return (
    <div
      className="relative flex min-h-full w-full flex-col bg-[#F1F3F8] text-[#171923] transition-colors duration-200 dark:bg-[#0C0F16] dark:text-white"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Hidden file input for Wallpaper picker */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleWallpaperChange}
        className="hidden"
        aria-hidden="true"
      />

      {/* Full-bleed Wallpaper backdrop when set on Home */}
      {hasWallpaper && prefs.wallpaperUri && (
        <>
          <img
            src={prefs.wallpaperUri}
            alt="Custom launcher wallpaper"
            referrerPolicy="no-referrer"
            className="pointer-events-none fixed inset-0 h-full w-full object-cover"
          />
          <div className="pointer-events-none fixed inset-0 bg-black/38" aria-hidden="true" />
        </>
      )}

      {/* Centered responsive shell (full-bleed bg, comfortable width on desktop/tablets) */}
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-4xl flex-col">
        {/* Top Bar matching MainActivity.kt */}
        <header className="flex h-14 shrink-0 items-center justify-between gap-4 px-5 sm:px-7">
          <button
            type="button"
            onClick={() => {
              setPage('Home');
              setActiveFolder(null);
            }}
            className={`text-[19px] font-semibold tracking-tight whitespace-nowrap shrink-0 cursor-pointer ${
              hasWallpaper
                ? 'text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]'
                : 'text-[#171923] dark:text-white'
            }`}
          >
            Galaxy Experience
          </button>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setQuickOpen(true)}
              aria-label="Quick panel"
              title="Quick panel"
              className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors cursor-pointer ${
                hasWallpaper
                  ? 'text-white hover:bg-white/15'
                  : 'text-[#171923] hover:bg-black/6 dark:text-white dark:hover:bg-white/10'
              }`}
            >
              <SlidersHorizontal className="h-5 w-5" strokeWidth={1.9} />
            </button>
            <button
              type="button"
              onClick={() => setPage('Settings')}
              aria-label="Settings"
              title="Settings"
              className={`flex h-11 w-11 items-center justify-center rounded-full transition-colors cursor-pointer ${
                hasWallpaper
                  ? 'text-white hover:bg-white/15'
                  : 'text-[#171923] hover:bg-black/6 dark:text-white dark:hover:bg-white/10'
              }`}
            >
              <Settings className="h-5 w-5" strokeWidth={1.9} />
            </button>
          </div>
        </header>

        {/* Active Page */}
        <main className="flex flex-1 flex-col">
          {page === 'Apps' && (
            <AppsPage
              apps={CATALOG_APPS}
              favourites={prefs.favourites}
              folders={prefs.folders}
              columns={prefs.columns}
              query={query}
              activeFolder={activeFolder}
              onQueryChange={setQuery}
              onBackHome={() => {
                setPage('Home');
                setActiveFolder(null);
              }}
              onSelectFolder={setActiveFolder}
              onOpenNewFolder={() => setShowFolderDialog(true)}
              onOpenManageFolder={() => setShowManageFolder(true)}
              onDeleteFolder={handleDeleteFolder}
              onToggleFavourite={handleToggleFavourite}
              onLaunchApp={handleLaunchApp}
            />
          )}

          {page === 'Notifications' && (
            <NotificationsPage
              notifications={notifications}
              accessEnabled={prefs.notificationAccessEnabled}
              onBack={() => setPage('Home')}
              onDismiss={(key) =>
                setNotifications((prev) => prev.filter((item) => item.key !== key))
              }
              onClearAll={() => setNotifications([])}
              onOpenAccessSettings={handleOpenNotificationAccess}
            />
          )}

          {page === 'Settings' && (
            <SettingsPage
              dark={prefs.dark}
              columns={prefs.columns}
              hasWallpaper={Boolean(prefs.wallpaperUri)}
              widgetCount={prefs.widgetIds.length}
              notificationAccessEnabled={prefs.notificationAccessEnabled}
              onSetDark={setDark}
              onSetColumns={setColumns}
              onPickWallpaper={() => fileInputRef.current?.click()}
              onClearWallpaper={() => {
                setWallpaperUri(null);
                showToast('Wallpaper removed');
              }}
              onOpenWidgetPicker={() => setShowWidgetPicker(true)}
              onOpenNotificationAccess={handleOpenNotificationAccess}
              onSetDefaultLauncher={handleSetDefaultLauncher}
              onOpenAndroidSettings={() => handleOpenAndroidSettings('Android system settings')}
              onBack={() => setPage('Home')}
            />
          )}

          {page === 'Home' && (
            <HomePage
              apps={CATALOG_APPS}
              favourites={prefs.favourites}
              folders={prefs.folders}
              widgetIds={prefs.widgetIds}
              columns={prefs.columns}
              now={now}
              quickNote={prefs.quickNote}
              hasWallpaper={hasWallpaper}
              onQuickNoteChange={setQuickNote}
              onRemoveWidget={removeWidget}
              onOpenApps={() => {
                setPage('Apps');
                setQuery('');
                setActiveFolder(null);
              }}
              onOpenSettings={() => setPage('Settings')}
              onOpenQuick={() => setQuickOpen(true)}
              onOpenNotifications={() => setPage('Notifications')}
              onOpenWidgetPicker={() => setShowWidgetPicker(true)}
              onToggleFavourite={handleToggleFavourite}
              onOpenFolder={(name) => {
                setActiveFolder(name);
                setPage('Apps');
              }}
              onLaunchApp={handleLaunchApp}
            />
          )}
        </main>
      </div>

      {/* Quick Panel Overlay */}
      <QuickPanel
        open={quickOpen}
        dark={prefs.dark}
        onToggleDark={setDark}
        onClose={() => setQuickOpen(false)}
        onOpenSettings={() => {
          setQuickOpen(false);
          setPage('Settings');
        }}
        onOpenAndroidSettings={handleOpenAndroidSettings}
      />

      {/* Modals */}
      <CreateFolderDialog
        open={showFolderDialog}
        existingNames={Object.keys(prefs.folders)}
        onClose={() => setShowFolderDialog(false)}
        onCreate={handleCreateFolder}
      />

      <ManageFolderDialog
        open={showManageFolder}
        folderName={activeFolder}
        apps={CATALOG_APPS}
        memberPackages={activeFolder ? (prefs.folders[activeFolder] ?? []) : []}
        onToggleApp={(pkg, checked) => {
          if (activeFolder) toggleAppInFolder(activeFolder, pkg, checked);
        }}
        onClose={() => setShowManageFolder(false)}
      />

      <WidgetPickerDialog
        open={showWidgetPicker}
        widgets={AVAILABLE_WIDGETS}
        activeIds={prefs.widgetIds}
        onToggleWidget={handleToggleWidget}
        onClose={() => setShowWidgetPicker(false)}
      />

      <NoticeDialog
        notice={notice}
        primaryAction={noticeAction}
        onClose={() => {
          setNotice(null);
          setNoticeAction(undefined);
        }}
      />

      {/* Subtle transient feedback toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 left-1/2 z-[55] -translate-x-1/2 rounded-full bg-[#171923] px-4 py-2 text-xs font-medium text-white shadow-lg dark:bg-[#B9C9FF] dark:text-[#0C0F16] whitespace-nowrap animate-modal-in"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
