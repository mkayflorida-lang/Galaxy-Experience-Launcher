import { ArrowLeft, Trash2 } from 'lucide-react';
import type { LauncherNotification } from '../types';

interface NotificationsPageProps {
  notifications: LauncherNotification[];
  accessEnabled: boolean;
  onBack: () => void;
  onDismiss: (key: string) => void;
  onClearAll: () => void;
  onOpenAccessSettings: () => void;
}

export function NotificationsPage({
  notifications,
  accessEnabled,
  onBack,
  onDismiss,
  onClearAll,
  onOpenAccessSettings,
}: NotificationsPageProps) {
  return (
    <div className="animate-page-enter flex min-h-full flex-col px-5 pb-8 pt-2 sm:px-7">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Home"
            className="flex h-11 w-11 items-center justify-center rounded-full text-[#171923] transition-colors hover:bg-black/6 dark:text-white dark:hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#405B9A] dark:focus-visible:outline-[#B9C9FF] cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[#171923] dark:text-white">
            Notifications
          </h1>
        </div>
        {notifications.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="min-h-[40px] rounded-xl px-3 py-1.5 text-xs font-semibold text-[#405B9A] transition-colors hover:bg-[#405B9A]/10 whitespace-nowrap dark:text-[#B9C9FF] dark:hover:bg-[#B9C9FF]/12 cursor-pointer"
          >
            Clear all
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="mt-6 rounded-[22px] bg-white p-6 shadow-sm dark:bg-[#202633]">
          <p className="text-sm leading-relaxed text-[#171923]/72 dark:text-white/72">
            No notifications available. Enable Galaxy Experience under Android notification access settings to display notifications here.
          </p>
          <button
            type="button"
            onClick={onOpenAccessSettings}
            className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#405B9A] px-4 py-2 text-xs font-semibold text-white transition-opacity hover:opacity-90 whitespace-nowrap dark:bg-[#B9C9FF] dark:text-[#0C0F16] cursor-pointer"
          >
            {accessEnabled ? 'Manage notification access' : 'Notification access settings'}
          </button>
        </div>
      ) : (
        <div className="mt-5 flex flex-col gap-3">
          {notifications.map((item) => (
            <article
              key={item.key}
              className="flex items-start justify-between gap-3 rounded-[20px] bg-white p-4 shadow-sm dark:bg-[#202633]"
            >
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-sm font-semibold text-[#171923] dark:text-white">
                  {item.title || item.packageName}
                </h2>
                {item.body && (
                  <p className="mt-1 text-[13px] leading-snug text-[#171923]/75 dark:text-white/75">
                    {item.body}
                  </p>
                )}
                <p className="mt-1.5 text-[11px] text-[#171923]/50 dark:text-white/50 tabular-nums">
                  {item.packageName}
                  <span aria-hidden="true"> · </span>
                  {new Intl.DateTimeFormat(undefined, {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: false,
                  }).format(new Date(item.timestamp))}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onDismiss(item.key)}
                aria-label="Dismiss notification"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#171923]/50 transition-colors hover:bg-black/6 hover:text-[#171923] dark:text-white/50 dark:hover:bg-white/10 dark:hover:text-white cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
