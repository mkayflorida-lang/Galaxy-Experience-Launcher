import { useEffect, useState } from 'react';
import { Check, Plus, X } from 'lucide-react';
import type { AppEntry, NoticeDialogState, WidgetDefinition, WidgetId } from '../types';
import { AppIcon } from './AppIcon';

interface CreateFolderDialogProps {
  open: boolean;
  existingNames: string[];
  onClose: () => void;
  onCreate: (name: string) => void;
}

export function CreateFolderDialog({
  open,
  existingNames,
  onClose,
  onCreate,
}: CreateFolderDialogProps) {
  const [name, setName] = useState('');

  useEffect(() => {
    if (open) setName('');
  }, [open]);

  if (!open) return null;

  const trimmed = name.trim();
  const isDuplicate = trimmed.length > 0 && existingNames.includes(trimmed);
  const canCreate = trimmed.length > 0 && !isDuplicate;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canCreate) return;
    onCreate(trimmed);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Create folder"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-in w-full max-w-sm rounded-[26px] bg-white p-6 text-[#171923] shadow-xl dark:bg-[#202633] dark:text-white"
      >
        <h2 className="font-display text-lg font-semibold">Create folder</h2>
        <div className="mt-4">
          <label htmlFor="folder-name-input" className="block text-xs font-medium text-[#171923]/65 dark:text-white/65">
            Folder name
          </label>
          <input
            id="folder-name-input"
            type="text"
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Media"
            className="mt-1.5 h-11 w-full rounded-xl border border-[#171923]/15 bg-transparent px-3.5 text-sm focus:border-[#405B9A] focus:outline-none dark:border-white/20 dark:focus:border-[#B9C9FF]"
          />
          {isDuplicate && (
            <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
              A folder with that name already exists.
            </p>
          )}
        </div>
        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] rounded-xl px-4 text-sm font-medium text-[#171923]/75 transition-colors hover:bg-black/6 dark:text-white/75 dark:hover:bg-white/10 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!canCreate}
            className="min-h-[42px] rounded-xl bg-[#405B9A] px-4 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40 dark:bg-[#B9C9FF] dark:text-[#0C0F16] cursor-pointer disabled:cursor-not-allowed"
          >
            Create
          </button>
        </div>
      </form>
    </div>
  );
}

interface ManageFolderDialogProps {
  open: boolean;
  folderName: string | null;
  apps: AppEntry[];
  memberPackages: string[];
  onToggleApp: (packageName: string, checked: boolean) => void;
  onClose: () => void;
}

export function ManageFolderDialog({
  open,
  folderName,
  apps,
  memberPackages,
  onToggleApp,
  onClose,
}: ManageFolderDialogProps) {
  if (!open || !folderName) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Apps in folder"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-in flex max-h-[82vh] w-full max-w-sm flex-col rounded-[26px] bg-white p-6 text-[#171923] shadow-xl dark:bg-[#202633] dark:text-white"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold">Apps in folder</h2>
          <span className="truncate text-xs text-[#171923]/60 dark:text-white/60">
            {folderName}
          </span>
        </div>

        <div className="launcher-scroll mt-4 flex-1 overflow-y-auto pr-1">
          {apps.map((app) => {
            const checked = memberPackages.includes(app.packageName);
            return (
              <label
                key={app.packageName}
                className="flex min-h-[50px] cursor-pointer items-center gap-3 rounded-xl px-2 py-1.5 transition-colors hover:bg-black/4 dark:hover:bg-white/6"
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => onToggleApp(app.packageName, e.target.checked)}
                  className="h-4.5 w-4.5 rounded accent-[#405B9A] dark:accent-[#B9C9FF]"
                />
                <AppIcon icon={app.icon} tint={app.tint} size="sm" />
                <span className="text-sm font-medium">{app.title}</span>
              </label>
            );
          })}
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] rounded-xl bg-[#405B9A] px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90 dark:bg-[#B9C9FF] dark:text-[#0C0F16] cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

interface WidgetPickerDialogProps {
  open: boolean;
  widgets: WidgetDefinition[];
  activeIds: WidgetId[];
  onToggleWidget: (id: WidgetId) => void;
  onClose: () => void;
}

export function WidgetPickerDialog({
  open,
  widgets,
  activeIds,
  onToggleWidget,
  onClose,
}: WidgetPickerDialogProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Add widget"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-in w-full max-w-md rounded-[26px] bg-white p-6 text-[#171923] shadow-xl dark:bg-[#202633] dark:text-white"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold">Add widget</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close widget picker"
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-black/6 dark:hover:bg-white/10 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-1 text-xs text-[#171923]/60 dark:text-white/60">
          Select widgets to show on your Home screen.
        </p>

        <div className="mt-4 flex flex-col gap-2.5">
          {widgets.map((widget) => {
            const added = activeIds.includes(widget.id);
            return (
              <button
                key={widget.id}
                type="button"
                onClick={() => onToggleWidget(widget.id)}
                className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-colors cursor-pointer ${
                  added
                    ? 'border-[#405B9A] bg-[#405B9A]/8 dark:border-[#B9C9FF] dark:bg-[#B9C9FF]/10'
                    : 'border-[#171923]/10 hover:bg-black/4 dark:border-white/12 dark:hover:bg-white/6'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold">{widget.title}</div>
                  <div className="mt-0.5 text-xs text-[#171923]/65 dark:text-white/65">
                    {widget.description}
                  </div>
                </div>
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                    added
                      ? 'bg-[#405B9A] text-white dark:bg-[#B9C9FF] dark:text-[#0C0F16]'
                      : 'bg-black/6 text-[#171923]/70 dark:bg-white/10 dark:text-white/70'
                  }`}
                >
                  {added ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] rounded-xl bg-[#405B9A] px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90 dark:bg-[#B9C9FF] dark:text-[#0C0F16] cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

interface NoticeDialogProps {
  notice: NoticeDialogState | null;
  onClose: () => void;
  primaryAction?: { label: string; onClick: () => void };
}

export function NoticeDialog({ notice, onClose, primaryAction }: NoticeDialogProps) {
  if (!notice) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={notice.title}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-in w-full max-w-sm rounded-[26px] bg-white p-6 text-[#171923] shadow-xl dark:bg-[#202633] dark:text-white"
      >
        <h2 className="font-display text-lg font-semibold">{notice.title}</h2>
        <p className="mt-2.5 text-sm leading-relaxed text-[#171923]/75 dark:text-white/75">
          {notice.message}
        </p>
        {notice.detail && (
          <p className="mt-2 text-xs text-[#171923]/55 dark:text-white/55">
            {notice.detail}
          </p>
        )}
        <div className="mt-6 flex items-center justify-end gap-2">
          {primaryAction && (
            <button
              type="button"
              onClick={primaryAction.onClick}
              className="min-h-[42px] rounded-xl px-4 text-sm font-semibold text-[#405B9A] transition-colors hover:bg-[#405B9A]/10 dark:text-[#B9C9FF] dark:hover:bg-[#B9C9FF]/12 cursor-pointer"
            >
              {primaryAction.label}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] rounded-xl bg-[#405B9A] px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90 dark:bg-[#B9C9FF] dark:text-[#0C0F16] cursor-pointer"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
}
