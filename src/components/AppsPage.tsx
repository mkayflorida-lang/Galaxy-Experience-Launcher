import { ArrowLeft, Folder, FolderPlus, Search, Trash2, X } from 'lucide-react';
import type { AppEntry, FolderMap } from '../types';
import { AppGrid } from './AppGrid';

interface AppsPageProps {
  apps: AppEntry[];
  favourites: string[];
  folders: FolderMap;
  columns: 3 | 4 | 5;
  query: string;
  activeFolder: string | null;
  onQueryChange: (q: string) => void;
  onBackHome: () => void;
  onSelectFolder: (name: string | null) => void;
  onOpenNewFolder: () => void;
  onOpenManageFolder: () => void;
  onDeleteFolder: (name: string) => void;
  onToggleFavourite: (packageName: string) => void;
  onLaunchApp: (app: AppEntry) => void;
}

export function AppsPage({
  apps,
  favourites,
  folders,
  columns,
  query,
  activeFolder,
  onQueryChange,
  onBackHome,
  onSelectFolder,
  onOpenNewFolder,
  onOpenManageFolder,
  onDeleteFolder,
  onToggleFavourite,
  onLaunchApp,
}: AppsPageProps) {
  const folderNames = Object.keys(folders);
  const filteredApps = activeFolder
    ? apps.filter((app) => (folders[activeFolder] ?? []).includes(app.packageName))
    : apps.filter((app) =>
        app.title.toLowerCase().includes(query.trim().toLowerCase())
      );

  return (
    <div className="animate-page-enter flex min-h-full flex-col px-4 pb-8 pt-2 sm:px-6">
      {/* Search Bar */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onBackHome}
          aria-label="Back to Home"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#171923] transition-colors hover:bg-black/6 dark:text-white dark:hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#405B9A] dark:focus-visible:outline-[#B9C9FF] cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#171923]/55 dark:text-white/55"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search apps"
            aria-label="Search apps"
            className="h-11 w-full rounded-2xl border border-[#171923]/12 bg-white pl-10 pr-10 text-sm text-[#171923] placeholder:text-[#171923]/50 focus:border-[#405B9A] focus:outline-none dark:border-white/15 dark:bg-[#202633] dark:text-white dark:placeholder:text-white/45 dark:focus:border-[#B9C9FF]"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQueryChange('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#171923]/60 hover:bg-black/8 dark:text-white/60 dark:hover:bg-white/10 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Helper text + New folder action */}
      <div className="mt-2 flex items-center justify-between gap-3 px-1">
        <p className="text-[11.5px] text-[#171923]/60 dark:text-white/60">
          Long-press an app to pin or unpin it.
        </p>
        <button
          type="button"
          onClick={onOpenNewFolder}
          className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-[#405B9A] transition-colors hover:bg-[#405B9A]/10 whitespace-nowrap dark:text-[#B9C9FF] dark:hover:bg-[#B9C9FF]/12 cursor-pointer"
        >
          <FolderPlus className="h-4 w-4" />
          <span>New folder</span>
        </button>
      </div>

      {/* Active folder view OR All apps + Folders */}
      {activeFolder ? (
        <div className="mt-3 flex flex-1 flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white px-3 py-2 shadow-sm dark:bg-[#202633]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onSelectFolder(null)}
                aria-label="Back to All apps"
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#171923] transition-colors hover:bg-black/6 dark:text-white dark:hover:bg-white/10 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <Folder className="h-4 w-4 text-[#405B9A] dark:text-[#B9C9FF]" />
              <span className="text-sm font-semibold text-[#171923] dark:text-white">
                {activeFolder}
              </span>
              <span className="text-xs text-[#171923]/55 dark:text-white/55 tabular-nums">
                · {filteredApps.length}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onOpenManageFolder}
                className="min-h-[38px] rounded-xl px-3 py-1.5 text-xs font-semibold text-[#405B9A] transition-colors hover:bg-[#405B9A]/10 whitespace-nowrap dark:text-[#B9C9FF] dark:hover:bg-[#B9C9FF]/12 cursor-pointer"
              >
                Manage apps in folder
              </button>
              <button
                type="button"
                onClick={() => onDeleteFolder(activeFolder)}
                aria-label={`Delete ${activeFolder} folder`}
                title={`Delete ${activeFolder}`}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-[#171923]/60 transition-colors hover:bg-red-500/10 hover:text-red-600 dark:text-white/60 dark:hover:text-red-400 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {filteredApps.length === 0 ? (
            <div className="py-14 text-center">
              <p className="text-sm text-[#171923]/65 dark:text-white/65">
                This folder is empty.
              </p>
              <button
                type="button"
                onClick={onOpenManageFolder}
                className="mt-3 rounded-xl bg-[#405B9A] px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 dark:bg-[#B9C9FF] dark:text-[#0C0F16] cursor-pointer"
              >
                Manage apps in folder
              </button>
            </div>
          ) : (
            <div className="mt-3">
              <AppGrid
                apps={filteredApps}
                favourites={favourites}
                columns={columns}
                onLaunch={onLaunchApp}
                onToggleFavourite={onToggleFavourite}
              />
            </div>
          )}
        </div>
      ) : (
        <div className="mt-2 flex-1">
          {folderNames.length > 0 && (
            <section className="mb-3 px-1" aria-label="Folders">
              <h2 className="mb-2 text-sm font-semibold text-[#171923] dark:text-white">
                Folders
              </h2>
              <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
                {folderNames.map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => onSelectFolder(name)}
                    className="inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-xl border border-[#171923]/10 bg-white px-3.5 py-2 text-xs font-medium text-[#171923] transition-colors hover:bg-[#171923]/5 whitespace-nowrap dark:border-white/12 dark:bg-[#202633] dark:text-white dark:hover:bg-white/10 cursor-pointer"
                  >
                    <Folder className="h-4 w-4 text-[#405B9A] dark:text-[#B9C9FF]" />
                    <span>{name}</span>
                    <span className="text-[#171923]/45 dark:text-white/45 tabular-nums">
                      · {(folders[name] ?? []).length}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          <AppGrid
            apps={filteredApps}
            favourites={favourites}
            columns={columns}
            onLaunch={onLaunchApp}
            onToggleFavourite={onToggleFavourite}
          />
        </div>
      )}
    </div>
  );
}
