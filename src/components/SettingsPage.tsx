import type { ReactNode } from 'react';
import {
  ArrowLeft,
  Bell,
  ChevronRight,
  ImagePlus,
  LayoutGrid,
  LayoutPanelTop,
  Pointer,
  Settings,
  Trash2,
} from 'lucide-react';

interface SettingsPageProps {
  dark: boolean;
  columns: 3 | 4 | 5;
  hasWallpaper: boolean;
  widgetCount: number;
  notificationAccessEnabled: boolean;
  onSetDark: (dark: boolean) => void;
  onSetColumns: (columns: 3 | 4 | 5) => void;
  onPickWallpaper: () => void;
  onClearWallpaper: () => void;
  onOpenWidgetPicker: () => void;
  onOpenNotificationAccess: () => void;
  onSetDefaultLauncher: () => void;
  onOpenAndroidSettings: () => void;
  onBack: () => void;
}

interface SettingRowProps {
  title: string;
  subtitle: string;
  icon: ReactNode;
  onClick?: () => void;
  trailing?: ReactNode;
}

function SettingRow({ title, subtitle, icon, onClick, trailing }: SettingRowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full min-h-[60px] items-center gap-4 rounded-2xl px-3 py-3 text-left transition-colors hover:bg-[#171923]/5 dark:hover:bg-white/7 focus-visible:outline-2 focus-visible:outline-[#405B9A] dark:focus-visible:outline-[#B9C9FF] cursor-pointer"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center text-[#171923] dark:text-white">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-[#171923] dark:text-white">
          {title}
        </span>
        <span className="block truncate text-xs text-[#171923]/60 dark:text-white/60">
          {subtitle}
        </span>
      </span>
      {trailing ?? (
        <ChevronRight className="h-4 w-4 shrink-0 text-[#171923]/45 dark:text-white/45" />
      )}
    </button>
  );
}

export function SettingsPage({
  dark,
  columns,
  hasWallpaper,
  widgetCount,
  notificationAccessEnabled,
  onSetDark,
  onSetColumns,
  onPickWallpaper,
  onClearWallpaper,
  onOpenWidgetPicker,
  onOpenNotificationAccess,
  onSetDefaultLauncher,
  onOpenAndroidSettings,
  onBack,
}: SettingsPageProps) {
  return (
    <div className="animate-page-enter flex min-h-full flex-col px-5 pb-6 pt-2 sm:px-7">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to Home"
          className="flex h-11 w-11 items-center justify-center rounded-full text-[#171923] transition-colors hover:bg-black/6 dark:text-white dark:hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#405B9A] dark:focus-visible:outline-[#B9C9FF] cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="font-display text-[27px] font-semibold tracking-tight text-[#171923] dark:text-white">
          Settings
        </h1>
      </div>
      <p className="mt-1 pl-2 text-sm text-[#171923]/65 dark:text-white/65">
        Personalise your launcher
      </p>

      {/* Dark mode */}
      <div className="mt-5 flex items-center justify-between gap-4 rounded-[22px] bg-white px-4 py-3.5 shadow-sm dark:bg-[#202633]">
        <div>
          <div className="text-sm font-medium text-[#171923] dark:text-white">
            Dark mode
          </div>
          <div className="text-xs text-[#171923]/60 dark:text-white/60">
            Launcher colour scheme
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={dark}
          aria-label="Toggle dark mode"
          onClick={() => onSetDark(!dark)}
          className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#405B9A] dark:focus-visible:outline-[#B9C9FF] cursor-pointer ${
            dark ? 'bg-[#B9C9FF]' : 'bg-[#171923]/20'
          }`}
        >
          <span
            className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-sm transition-transform duration-150 dark:bg-[#0C0F16] ${
              dark ? 'translate-x-7' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {/* Home screen / Drawer Grid Segmented Control */}
      <section className="mt-5">
        <h2 className="mb-2.5 pl-1 text-sm font-medium text-[#171923] dark:text-white">
          Home screen grid
        </h2>
        <div
          className="grid grid-cols-3 gap-1 rounded-2xl bg-[#171923]/7 p-1 dark:bg-white/8"
          role="radiogroup"
          aria-label="App drawer grid columns"
        >
          {([3, 4, 5] as const).map((count) => {
            const selected = columns === count;
            return (
              <button
                key={count}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onSetColumns(count)}
                className={`min-h-[42px] rounded-xl text-sm font-semibold tabular-nums transition-all duration-150 whitespace-nowrap cursor-pointer ${
                  selected
                    ? 'bg-white text-[#405B9A] shadow-sm dark:bg-[#B9C9FF] dark:text-[#0C0F16]'
                    : 'text-[#171923]/70 hover:text-[#171923] dark:text-white/70 dark:hover:text-white'
                }`}
              >
                {count} ×
              </button>
            );
          })}
        </div>
      </section>

      {/* Settings List */}
      <div className="mt-4 flex flex-col divide-y divide-[#171923]/6 rounded-[22px] bg-white p-2 shadow-sm dark:divide-white/8 dark:bg-[#202633]">
        <div className="flex items-center">
          <div className="min-w-0 flex-1">
            <SettingRow
              title="Wallpaper and style"
              subtitle={
                hasWallpaper
                  ? 'Custom wallpaper active · Tap to replace'
                  : 'Choose an image from this device'
              }
              icon={<ImagePlus className="h-5 w-5" />}
              onClick={onPickWallpaper}
            />
          </div>
          {hasWallpaper && (
            <button
              type="button"
              onClick={onClearWallpaper}
              aria-label="Remove wallpaper"
              title="Remove wallpaper"
              className="mr-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#171923]/55 transition-colors hover:bg-red-500/10 hover:text-red-600 dark:text-white/55 dark:hover:text-red-400 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>

        <SettingRow
          title="Add widget"
          subtitle={
            widgetCount > 0
              ? `${widgetCount} active on Home · Choose widgets`
              : 'Choose a widget to display on Home'
          }
          icon={<LayoutPanelTop className="h-5 w-5" />}
          onClick={onOpenWidgetPicker}
        />

        <SettingRow
          title="Notification access"
          subtitle={
            notificationAccessEnabled
              ? 'Preview enabled in launcher · Open settings'
              : 'Open Android notification access settings'
          }
          icon={<Bell className="h-5 w-5" />}
          onClick={onOpenNotificationAccess}
        />

        <SettingRow
          title="Set as default launcher"
          subtitle="Choose Galaxy Experience as Home"
          icon={<LayoutGrid className="h-5 w-5" />}
          onClick={onSetDefaultLauncher}
        />

        <SettingRow
          title="Gestures"
          subtitle="Swipe down: Quick panel · Swipe up: All apps"
          icon={<Pointer className="h-5 w-5" />}
          trailing={<span />}
        />

        <SettingRow
          title="Android system settings"
          subtitle="Wi-Fi, Bluetooth, sound and display controls"
          icon={<Settings className="h-5 w-5" />}
          onClick={onOpenAndroidSettings}
        />
      </div>

      <footer className="mt-auto pt-8 text-xs text-[#171923]/50 dark:text-white/50">
        Galaxy Experience Launcher · v0.2.0
      </footer>
    </div>
  );
}
