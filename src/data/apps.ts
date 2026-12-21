import type { AppEntry } from '../types';

/**
 * Built-in catalog of launcher app entries mirroring Android PackageManager
 * discovery (`Intent.ACTION_MAIN` + `Intent.CATEGORY_LAUNCHER`), sorted
 * alphabetically by title just as `discoverApps()` does in MainActivity.kt.
 */
export const CATALOG_APPS: AppEntry[] = [
  {
    title: 'Browser',
    packageName: 'com.galaxyexperience.browser',
    icon: 'globe',
    tint: '#3B6FD4',
    category: 'Internet',
  },
  {
    title: 'Calculator',
    packageName: 'com.galaxyexperience.calculator',
    icon: 'calculator',
    tint: '#2E8B6E',
    category: 'Tools',
  },
  {
    title: 'Calendar',
    packageName: 'com.galaxyexperience.calendar',
    icon: 'calendar',
    tint: '#D95D4E',
    category: 'Productivity',
  },
  {
    title: 'Camera',
    packageName: 'com.galaxyexperience.camera',
    icon: 'camera',
    tint: '#C94A5A',
    category: 'Media',
  },
  {
    title: 'Clock',
    packageName: 'com.galaxyexperience.clock',
    icon: 'clock',
    tint: '#5D56B0',
    category: 'Tools',
  },
  {
    title: 'Compass',
    packageName: 'com.galaxyexperience.compass',
    icon: 'compass',
    tint: '#475569',
    category: 'Tools',
  },
  {
    title: 'Contacts',
    packageName: 'com.galaxyexperience.contacts',
    icon: 'users',
    tint: '#C8772E',
    category: 'Communication',
  },
  {
    title: 'Email',
    packageName: 'com.galaxyexperience.mail',
    icon: 'mail',
    tint: '#2A7DA8',
    category: 'Communication',
  },
  {
    title: 'Files',
    packageName: 'com.galaxyexperience.files',
    icon: 'folder',
    tint: '#D08D28',
    category: 'Tools',
  },
  {
    title: 'Gallery',
    packageName: 'com.galaxyexperience.gallery',
    icon: 'image',
    tint: '#B94A76',
    category: 'Media',
  },
  {
    title: 'Maps',
    packageName: 'com.galaxyexperience.maps',
    icon: 'map-pin',
    tint: '#2D8A6B',
    category: 'Navigation',
  },
  {
    title: 'Messages',
    packageName: 'com.galaxyexperience.messages',
    icon: 'message-square',
    tint: '#2B78C5',
    category: 'Communication',
  },
  {
    title: 'Music',
    packageName: 'com.galaxyexperience.music',
    icon: 'music',
    tint: '#7A54C2',
    category: 'Media',
  },
  {
    title: 'Notes',
    packageName: 'com.galaxyexperience.notes',
    icon: 'notebook',
    tint: '#C98A2B',
    category: 'Productivity',
  },
  {
    title: 'Phone',
    packageName: 'com.galaxyexperience.dialer',
    icon: 'phone',
    tint: '#29965F',
    category: 'Communication',
  },
  {
    title: 'Settings',
    packageName: 'com.android.settings',
    icon: 'settings',
    tint: '#526074',
    category: 'System',
  },
  {
    title: 'Store',
    packageName: 'com.galaxyexperience.store',
    icon: 'shopping-bag',
    tint: '#4A68B8',
    category: 'System',
  },
  {
    title: 'Tasks',
    packageName: 'com.galaxyexperience.tasks',
    icon: 'check-square',
    tint: '#3D7E9A',
    category: 'Productivity',
  },
  {
    title: 'Voice Recorder',
    packageName: 'com.galaxyexperience.voicerecorder',
    icon: 'mic',
    tint: '#B84B59',
    category: 'Media',
  },
  {
    title: 'Weather',
    packageName: 'com.galaxyexperience.weather',
    icon: 'cloud-sun',
    tint: '#3E7CB1',
    category: 'Information',
  },
].sort((a, b) => a.title.toLowerCase().localeCompare(b.title.toLowerCase()));
