import {
  Calculator,
  Calendar,
  Camera,
  CheckSquare,
  Clock,
  CloudSun,
  Compass,
  Folder,
  Globe,
  Image,
  Mail,
  MapPin,
  MessageSquare,
  Mic,
  Music,
  NotebookPen,
  Phone,
  Settings,
  ShoppingBag,
  Users,
} from 'lucide-react';
import type { AppIconName } from '../types';

interface AppIconProps {
  icon: AppIconName;
  tint: string;
  size?: 'sm' | 'md' | 'lg';
}

const ICON_MAP = {
  globe: Globe,
  calculator: Calculator,
  calendar: Calendar,
  camera: Camera,
  clock: Clock,
  compass: Compass,
  users: Users,
  folder: Folder,
  image: Image,
  mail: Mail,
  'map-pin': MapPin,
  'message-square': MessageSquare,
  music: Music,
  notebook: NotebookPen,
  phone: Phone,
  settings: Settings,
  'shopping-bag': ShoppingBag,
  'check-square': CheckSquare,
  mic: Mic,
  'cloud-sun': CloudSun,
} as const;

export function AppIcon({ icon, tint, size = 'md' }: AppIconProps) {
  const Icon = ICON_MAP[icon];
  const boxClass =
    size === 'sm'
      ? 'w-10 h-10 rounded-[12px]'
      : size === 'lg'
        ? 'w-14 h-14 rounded-[18px]'
        : 'w-12 h-12 rounded-[15px]';
  const iconClass =
    size === 'sm' ? 'w-5 h-5' : size === 'lg' ? 'w-7 h-7' : 'w-6 h-6';

  return (
    <span
      className={`${boxClass} inline-flex items-center justify-center shrink-0 text-white shadow-sm transition-transform duration-150`}
      style={{ backgroundColor: tint }}
      aria-hidden="true"
    >
      <Icon className={iconClass} strokeWidth={1.9} />
    </span>
  );
}
