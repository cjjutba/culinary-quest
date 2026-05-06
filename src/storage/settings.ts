import type { AppSettings } from '@/types';
import { SETTINGS_KEY } from './schema';

export const DEFAULT_SETTINGS: AppSettings = {
  soundEnabled: true,
  musicEnabled: true,
  scanlinesEnabled: false,
  currentSaveSlot: null,
  masterVolume: 0.7,
};

export function getSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    // Merge into defaults so new fields added later don't crash old saves.
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function setSettings(next: AppSettings): AppSettings {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  return next;
}

export function patchSettings(patch: Partial<AppSettings>): AppSettings {
  const merged = { ...getSettings(), ...patch };
  return setSettings(merged);
}

export function resetSettings(): AppSettings {
  localStorage.removeItem(SETTINGS_KEY);
  return { ...DEFAULT_SETTINGS };
}
