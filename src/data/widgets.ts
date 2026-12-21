import type { WidgetDefinition } from '../types';

export const AVAILABLE_WIDGETS: WidgetDefinition[] = [
  {
    id: 'clock_world',
    title: 'World Clock',
    provider: 'com.galaxyexperience.clock',
    description: 'Local time alongside two reference time zones.',
  },
  {
    id: 'calendar_agenda',
    title: 'Today',
    provider: 'com.galaxyexperience.calendar',
    description: 'Current day, date, and quick week progress indicator.',
  },
  {
    id: 'quick_note',
    title: 'Quick Note',
    provider: 'com.galaxyexperience.notes',
    description: 'Editable scratchpad saved locally on this device.',
  },
  {
    id: 'device_overview',
    title: 'Device Status',
    provider: 'com.galaxyexperience.launcher',
    description: 'Displays browser viewport, grid density, and connection status.',
  },
];
