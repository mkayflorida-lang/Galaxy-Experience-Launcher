import { Bluetooth, SunMedium, Volume2, Wifi, X } from 'lucide-react';

interface QuickPanelProps {
  open: boolean;
  dark: boolean;
  onToggleDark: (dark: boolean) => void;
  onClose: () => void;
  onOpenSettings: () => void;
  onOpenAndroidSettings: (label: string) => void;
}

export function QuickPanel({
  open,
  dark,
  onToggleDark,
  onClose,
  onOpenSettings,
  onOpenAndroidSettings,
}: QuickPanelProps) {
  if (!open) return null;

  const tiles = [
    { label: 'Wi-Fi', icon: Wifi },
    { label: 'Bluetooth', icon: Bluetooth },
    { label: 'Sound', icon: Volume2 },
    { label: 'Display', icon: SunMedium },
  ] as const;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#F2F3F7] text-[#171923] dark:bg-[#151820] dark:text-white animate-panel-in"
      role="dialog"
      aria-modal="true"
      aria-label="Quick panel"
    >
      <div className="mx-auto flex h-full w-full max-w-4xl flex-col px-5 pb-6 pt-5 sm:px-8">
        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <h1 className="font-display text-[26px] font-semibold tracking-tight">
            Quick panel
          </h1>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick panel"
            className="flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-black/6 dark:hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#405B9A] dark:focus-visible:outline-[#B9C9FF] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="mt-1 text-sm text-[#171923]/65 dark:text-white/65">
          Swipe down on Home to open this panel
        </p>

        {/* 2x2 Quick Tiles */}
        <div className="mt-7 grid grid-cols-2 gap-3">
          {tiles.map(({ label, icon: Icon }) => (
            <button
              key={label}
              type="button"
              onClick={() => onOpenAndroidSettings(label)}
              className="flex min-h-[60px] items-center gap-3 rounded-[20px] bg-white px-4 py-3.5 text-left shadow-sm transition-all duration-150 hover:bg-black/2 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-[#405B9A] dark:bg-[#303641] dark:hover:bg-[#39404d] dark:focus-visible:outline-[#B9C9FF] cursor-pointer"
            >
              <Icon className="h-5 w-5 shrink-0" strokeWidth={1.9} />
              <span className="text-[13px] font-medium whitespace-nowrap">{label}</span>
            </button>
          ))}
        </div>

        {/* Dark Mode Toggle */}
        <div className="mt-7 flex items-center justify-between gap-4 rounded-[20px] bg-white px-4 py-4 shadow-sm dark:bg-[#202633]">
          <div>
            <div className="text-sm font-medium">Dark mode</div>
            <div className="text-xs text-[#171923]/60 dark:text-white/60">
              Launcher appearance
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={dark}
            aria-label="Toggle dark mode"
            onClick={() => onToggleDark(!dark)}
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

        {/* Footer actions */}
        <div className="mt-auto flex flex-col gap-2.5 pt-8">
          <button
            type="button"
            onClick={onOpenSettings}
            className="flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#405B9A] px-6 text-sm font-semibold text-white transition-opacity hover:opacity-92 active:scale-[0.99] dark:bg-[#B9C9FF] dark:text-[#0C0F16] cursor-pointer"
          >
            Launcher settings
          </button>
          <button
            type="button"
            onClick={() => onOpenAndroidSettings('Android system settings')}
            className="flex min-h-[48px] w-full items-center justify-center rounded-full border border-[#171923]/20 bg-transparent px-6 text-sm font-semibold text-[#171923] transition-colors hover:bg-black/5 active:scale-[0.99] dark:border-white/25 dark:text-white dark:hover:bg-white/10 cursor-pointer"
          >
            Android system settings
          </button>
        </div>
      </div>
    </div>
  );
}
