import {
  Bell,
  Folder,
  LayoutGrid,
  LayoutPanelTop,
  Palette,
  Settings,
  SlidersHorizontal,
} from 'lucide-react';
import type { AppEntry, FolderMap, WidgetId } from '../types';
import { AppGrid } from './AppGrid';
import { WidgetsArea } from './WidgetsArea';

interface HomePageProps {
  apps: AppEntry[];
  favourites: string[];
  folders: FolderMap;
  widgetIds: WidgetId[];
  columns: 3 | 4 | 5;
  now: Date;
  quickNote: string;
  hasWallpaper: boolean;
  onQuickNoteChange: (note: string) => void;
  onRemoveWidget: (id: WidgetId) => void;
  onOpenApps: () => void;
  onOpenSettings: () => void;
  onOpenQuick: () => void;
  onOpenNotifications: () => void;
  onOpenWidgetPicker: () => void;
  onToggleFavourite: (packageName: string) => void;
  onOpenFolder: (folderName: string) => void;
  onLaunchApp: (app: AppEntry) => void;
}

export function HomePage({
  apps,
  favourites,
  folders,
  widgetIds,
  columns,
  now,
  quickNote,
  hasWallpaper,
  onQuickNoteChange,
  onRemoveWidget,
  onOpenApps,
  onOpenSettings,
  onOpenQuick,
  onOpenNotifications,
  onOpenWidgetPicker,
  onToggleFavourite,
  onOpenFolder,
  onLaunchApp,
}: HomePageProps) {
  const pinnedApps = apps.filter((app) => favourites.includes(app.packageName)).slice(0, 12);
  const folderNames = Object.keys(folders).slice(0, 4);

  const formattedDate = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(now);

  const formattedTime = new Intl.DateTimeFormat(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(now);

  const fgClass = hasWallpaper
    ? 'text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.55)]'
    : 'text-[#171923] dark:text-white';
  const subFgClass = hasWallpaper
    ? 'text-white/80 drop-shadow-[0_1px_3px_rgba(0,0,0,0.5)]'
    : 'text-[#171923]/72 dark:text-white/75';
  const mutedFgClass = hasWallpaper
    ? 'text-white/70'
    : 'text-[#171923]/65 dark:text-white/65';
  const tileClass = hasWallpaper
    ? 'bg-[#202633]/88 text-white backdrop-blur-md hover:bg-[#2a3142]/92'
    : 'bg-white/95 text-[#171923] hover:bg-white dark:bg-[#202633]/94 dark:text-white dark:hover:bg-[#272e3e]';
  const dockClass = hasWallpaper
    ? 'bg-[#202633]/88 text-white backdrop-blur-md'
    : 'bg-white/95 text-[#171923] dark:bg-[#202633]/94 dark:text-white';

  return (
    <div className="animate-page-enter flex min-h-full flex-col justify-between px-5 pb-3 pt-4 sm:px-7">
      <div className="flex-1">
        {/* Hero Clock / Date */}
        <section className="pt-4 sm:pt-7">
          <p className={`text-sm font-medium ${subFgClass}`}>{formattedDate}</p>
          <div className={`font-display mt-1 text-[58px] font-light leading-[1.04] tracking-tight tabular-nums sm:text-[72px] ${fgClass}`}>
            {formattedTime}
          </div>
          <p className={`mt-1 text-[15px] font-normal ${subFgClass}`}>
            Your Galaxy Experience
          </p>
        </section>

        {/* Home Widgets */}
        <WidgetsArea
          widgetIds={widgetIds}
          now={now}
          columns={columns}
          quickNote={quickNote}
          onQuickNoteChange={onQuickNoteChange}
          onRemoveWidget={onRemoveWidget}
          hasWallpaper={hasWallpaper}
        />

        {/* Feature Tiles (Quick panel & Personalise) */}
        <section className="mt-6 grid grid-cols-2 gap-3" aria-label="Launcher shortcuts">
          <button
            type="button"
            onClick={onOpenQuick}
            className={`flex flex-col items-start rounded-[23px] p-4 text-left shadow-sm transition-all duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#405B9A] dark:focus-visible:outline-[#B9C9FF] cursor-pointer ${tileClass}`}
          >
            <SlidersHorizontal className="h-6 w-6" strokeWidth={1.85} />
            <span className="mt-5 text-sm font-medium whitespace-nowrap">Quick panel</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            className={`flex flex-col items-start rounded-[23px] p-4 text-left shadow-sm transition-all duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#405B9A] dark:focus-visible:outline-[#B9C9FF] cursor-pointer ${tileClass}`}
          >
            <Palette className="h-6 w-6" strokeWidth={1.85} />
            <span className="mt-5 text-sm font-medium whitespace-nowrap">Personalise</span>
          </button>
        </section>

        {/* Favourites */}
        <section className="mt-6" aria-label="Favourites">
          <h2 className={`text-[17px] font-semibold tracking-tight ${fgClass}`}>
            Favourites
          </h2>
          {pinnedApps.length === 0 ? (
            <p className={`py-4 text-[13px] leading-relaxed ${mutedFgClass}`}>
              Open All apps and long-press an app to pin it here.
            </p>
          ) : (
            <div className="mt-1">
              <AppGrid
                apps={pinnedApps}
                favourites={favourites}
                columns={4}
                onLaunch={onLaunchApp}
                onToggleFavourite={onToggleFavourite}
                hasWallpaper={hasWallpaper}
              />
            </div>
          )}
        </section>

        {/* Folder shortcuts */}
        {folderNames.length > 0 && (
          <section className="mt-3" aria-label="Folders">
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
              {folderNames.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => onOpenFolder(name)}
                  className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium shadow-sm transition-colors whitespace-nowrap cursor-pointer ${tileClass}`}
                >
                  <Folder className="h-4 w-4 text-[#405B9A] dark:text-[#B9C9FF]" strokeWidth={1.9} />
                  <span>{name}</span>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Bottom Dock */}
      <nav
        aria-label="Home dock"
        className={`sticky bottom-3 mt-6 flex items-center justify-evenly rounded-[30px] p-1.5 shadow-md ${dockClass}`}
      >
        <button
          type="button"
          onClick={onOpenApps}
          aria-label="All apps"
          title="All apps"
          className="flex h-12 w-12 items-center justify-center rounded-full transition-colors hover:bg-black/6 dark:hover:bg-white/10 active:scale-95 focus-visible:outline-2 focus-visible:outline-[#405B9A] dark:focus-visible:outline-[#B9C9FF] cursor-pointer"
        >
          <LayoutGrid className="h-5 w-5" strokeWidth={1.9} />
        </button>
        <button
          type="button"
          onClick={onOpenQuick}
          aria-label="Quick panel"
          title="Quick panel"
          className="flex h-12 w-12 items-center justify-center rounded-full transition-colors hover:bg-black/6 dark:hover:bg-white/10 active:scale-95 focus-visible:outline-2 focus-visible:outline-[#405B9A] dark:focus-visible:outline-[#B9C9FF] cursor-pointer"
        >
          <SlidersHorizontal className="h-5 w-5" strokeWidth={1.9} />
        </button>
        <button
          type="button"
          onClick={onOpenNotifications}
          aria-label="Notifications"
          title="Notifications"
          className="flex h-12 w-12 items-center justify-center rounded-full transition-colors hover:bg-black/6 dark:hover:bg-white/10 active:scale-95 focus-visible:outline-2 focus-visible:outline-[#405B9A] dark:focus-visible:outline-[#B9C9FF] cursor-pointer"
        >
          <Bell className="h-5 w-5" strokeWidth={1.9} />
        </button>
        <button
          type="button"
          onClick={onOpenWidgetPicker}
          aria-label="Add widget"
          title="Add widget"
          className="flex h-12 w-12 items-center justify-center rounded-full transition-colors hover:bg-black/6 dark:hover:bg-white/10 active:scale-95 focus-visible:outline-2 focus-visible:outline-[#405B9A] dark:focus-visible:outline-[#B9C9FF] cursor-pointer"
        >
          <LayoutPanelTop className="h-5 w-5" strokeWidth={1.9} />
        </button>
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Settings"
          title="Settings"
          className="flex h-12 w-12 items-center justify-center rounded-full transition-colors hover:bg-black/6 dark:hover:bg-white/10 active:scale-95 focus-visible:outline-2 focus-visible:outline-[#405B9A] dark:focus-visible:outline-[#B9C9FF] cursor-pointer"
        >
          <Settings className="h-5 w-5" strokeWidth={1.9} />
        </button>
      </nav>
    </div>
  );
}
