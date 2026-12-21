import { useRef } from 'react';
import { Pin } from 'lucide-react';
import type { AppEntry } from '../types';
import { AppIcon } from './AppIcon';

interface AppGridProps {
  apps: AppEntry[];
  favourites: string[];
  columns: 3 | 4 | 5;
  onLaunch: (app: AppEntry) => void;
  onToggleFavourite: (packageName: string) => void;
  hasWallpaper?: boolean;
}

const GRID_COL_CLASS: Record<3 | 4 | 5, string> = {
  3: 'grid-cols-3',
  4: 'grid-cols-4',
  5: 'grid-cols-5',
};

export function AppGrid({
  apps,
  favourites,
  columns,
  onLaunch,
  onToggleFavourite,
  hasWallpaper = false,
}: AppGridProps) {
  const pressTimerRef = useRef<number | null>(null);
  const longPressedRef = useRef(false);

  const clearTimer = () => {
    if (pressTimerRef.current !== null) {
      window.clearTimeout(pressTimerRef.current);
      pressTimerRef.current = null;
    }
  };

  const handlePointerDown = (packageName: string) => {
    longPressedRef.current = false;
    clearTimer();
    pressTimerRef.current = window.setTimeout(() => {
      longPressedRef.current = true;
      onToggleFavourite(packageName);
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate?.(18);
      }
    }, 480);
  };

  const handlePointerEnd = () => {
    clearTimer();
  };

  const handleClick = (app: AppEntry) => {
    if (longPressedRef.current) {
      longPressedRef.current = false;
      return;
    }
    onLaunch(app);
  };

  if (apps.length === 0) {
    return (
      <div className="py-12 text-center text-sm text-[#171923]/60 dark:text-white/60">
        No matching apps found.
      </div>
    );
  }

  return (
    <div
      className={`grid ${GRID_COL_CLASS[columns]} gap-x-2 gap-y-5 px-1 py-3`}
      role="list"
    >
      {apps.map((app) => {
        const isPinned = favourites.includes(app.packageName);
        return (
          <div key={app.packageName} role="listitem" className="relative flex flex-col items-center">
            <button
              type="button"
              onPointerDown={() => handlePointerDown(app.packageName)}
              onPointerUp={handlePointerEnd}
              onPointerLeave={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              onContextMenu={(e) => {
                e.preventDefault();
                onToggleFavourite(app.packageName);
              }}
              onClick={() => handleClick(app)}
              title={`${app.title} (long-press or right-click to ${isPinned ? 'unpin' : 'pin'})`}
              className="group flex w-full min-h-[76px] flex-col items-center justify-start gap-2 rounded-2xl p-2 transition-colors duration-150 hover:bg-[#171923]/5 dark:hover:bg-white/10 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#405B9A] dark:focus-visible:outline-[#B9C9FF] select-none cursor-pointer"
            >
              <div className="relative">
                <AppIcon icon={app.icon} tint={app.tint} size="md" />
                {isPinned && (
                  <span
                    className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#405B9A] text-white shadow-sm dark:bg-[#B9C9FF] dark:text-[#0C0F16]"
                    aria-label="Pinned favourite"
                  >
                    <Pin className="h-2.5 w-2.5" strokeWidth={2.5} />
                  </span>
                )}
              </div>
              <span
                className={`w-full truncate text-center text-[11.5px] font-medium leading-tight ${
                  hasWallpaper
                    ? 'text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.7)]'
                    : 'text-[#171923] dark:text-white'
                }`}
              >
                {app.title}
              </span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
