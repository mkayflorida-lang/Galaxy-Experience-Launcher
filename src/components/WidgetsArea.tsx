import { CalendarDays, Clock, MonitorSmartphone, NotebookPen, X } from 'lucide-react';
import type { WidgetId } from '../types';

interface WidgetsAreaProps {
  widgetIds: WidgetId[];
  now: Date;
  columns: 3 | 4 | 5;
  quickNote: string;
  onQuickNoteChange: (note: string) => void;
  onRemoveWidget: (id: WidgetId) => void;
  hasWallpaper: boolean;
}

function formatZoneTime(date: Date, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone,
    }).format(date);
  } catch {
    return '--:--';
  }
}

export function WidgetsArea({
  widgetIds,
  now,
  columns,
  quickNote,
  onQuickNoteChange,
  onRemoveWidget,
  hasWallpaper,
}: WidgetsAreaProps) {
  if (widgetIds.length === 0) return null;

  const surfaceClass = hasWallpaper
    ? 'bg-[#202633]/82 text-white backdrop-blur-md'
    : 'bg-white text-[#171923] dark:bg-[#202633] dark:text-white';
  const mutedClass = hasWallpaper
    ? 'text-white/70'
    : 'text-[#171923]/60 dark:text-white/60';
  const headingClass = hasWallpaper
    ? 'text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]'
    : 'text-[#171923] dark:text-white';

  const dayOfWeek = now.getDay() === 0 ? 7 : now.getDay();
  const weekProgress = Math.round((dayOfWeek / 7) * 100);

  return (
    <section aria-label="Widgets" className="mt-5">
      <h2 className={`mb-2.5 text-sm font-semibold tracking-tight ${headingClass}`}>
        Widgets
      </h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {widgetIds.map((id) => {
          if (id === 'clock_world') {
            return (
              <div
                key={id}
                className={`relative rounded-[22px] p-4 shadow-sm ${surfaceClass}`}
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${mutedClass}`}>
                    <Clock className="h-3.5 w-3.5" />
                    World Clock
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveWidget(id)}
                    aria-label="Remove World Clock widget"
                    className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer ${mutedClass}`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3 tabular-nums">
                  <div>
                    <div className="font-display text-2xl font-light leading-none">
                      {formatZoneTime(now, 'Europe/London')}
                    </div>
                    <div className={`mt-1 text-xs ${mutedClass}`}>London</div>
                  </div>
                  <div>
                    <div className="font-display text-2xl font-light leading-none">
                      {formatZoneTime(now, 'Asia/Seoul')}
                    </div>
                    <div className={`mt-1 text-xs ${mutedClass}`}>Seoul</div>
                  </div>
                </div>
              </div>
            );
          }

          if (id === 'calendar_agenda') {
            return (
              <div
                key={id}
                className={`relative rounded-[22px] p-4 shadow-sm ${surfaceClass}`}
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${mutedClass}`}>
                    <CalendarDays className="h-3.5 w-3.5" />
                    Today
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveWidget(id)}
                    aria-label="Remove Today widget"
                    className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer ${mutedClass}`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="text-lg font-semibold leading-snug">
                  {new Intl.DateTimeFormat(undefined, {
                    weekday: 'long',
                    month: 'short',
                    day: 'numeric',
                  }).format(now)}
                </div>
                <div className={`mt-2 flex items-center justify-between text-xs tabular-nums ${mutedClass}`}>
                  <span>Week progress</span>
                  <span>Day {dayOfWeek} of 7</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                  <div
                    className="h-full rounded-full bg-[#405B9A] dark:bg-[#B9C9FF]"
                    style={{ width: `${weekProgress}%` }}
                  />
                </div>
              </div>
            );
          }

          if (id === 'quick_note') {
            return (
              <div
                key={id}
                className={`relative rounded-[22px] p-4 shadow-sm ${surfaceClass}`}
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${mutedClass}`}>
                    <NotebookPen className="h-3.5 w-3.5" />
                    Quick Note
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveWidget(id)}
                    aria-label="Remove Quick Note widget"
                    className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer ${mutedClass}`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <textarea
                  value={quickNote}
                  onChange={(e) => onQuickNoteChange(e.target.value)}
                  placeholder="Write a quick reminder..."
                  rows={2}
                  aria-label="Quick Note text"
                  className="w-full resize-none rounded-xl bg-black/5 px-3 py-2 text-sm placeholder:opacity-55 focus:outline-2 focus:outline-[#405B9A] dark:bg-white/8 dark:focus:outline-[#B9C9FF]"
                />
              </div>
            );
          }

          return (
            <div
              key={id}
              className={`relative rounded-[22px] p-4 shadow-sm ${surfaceClass}`}
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${mutedClass}`}>
                  <MonitorSmartphone className="h-3.5 w-3.5" />
                  Device Status
                </span>
                <button
                  type="button"
                  onClick={() => onRemoveWidget(id)}
                  aria-label="Remove Device Status widget"
                  className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer ${mutedClass}`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs tabular-nums">
                <div>
                  <div className={mutedClass}>Drawer grid</div>
                  <div className="mt-0.5 text-sm font-semibold">{columns} columns</div>
                </div>
                <div>
                  <div className={mutedClass}>Connection</div>
                  <div className="mt-0.5 text-sm font-semibold">
                    {typeof navigator !== 'undefined' && navigator.onLine ? 'Online' : 'Offline'}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
