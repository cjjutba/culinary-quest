import type { ThesisExportPayload } from '@/types';
import {
  clearAllData as clearAnalyticsData,
  getAllAttempts,
  getAllSessions,
  getStorageInfo,
} from './analytics';
import { getAllSaveSlots } from './saves';
import { getSettings } from './settings';

export * from './schema';
export * from './settings';
export * from './saves';
export * from './analytics';

export async function buildExportPayload(): Promise<ThesisExportPayload> {
  const [attempts, sessions] = await Promise.all([
    getAllAttempts(),
    getAllSessions(),
  ]);
  return {
    exportedAt: new Date().toISOString(),
    schemaVersion: 1,
    settings: getSettings(),
    saves: getAllSaveSlots(),
    attempts,
    sessions,
  };
}

/**
 * Triggers a JSON download of all thesis-relevant data via the browser.
 * Filename pattern: culquest_export_{playerName}_{ISO date}.json
 */
export async function exportThesisData(): Promise<string> {
  const payload = await buildExportPayload();
  const settings = payload.settings;
  const slot =
    settings.currentSaveSlot != null
      ? payload.saves[settings.currentSaveSlot]
      : null;
  const playerName = slot?.playerName?.toLowerCase() ?? 'guest';
  const isoDate = new Date().toISOString().slice(0, 10);
  const filename = `culquest_export_${playerName}_${isoDate}.json`;

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  return filename;
}

export async function clearAllPersistentData(): Promise<void> {
  await clearAnalyticsData();
  // Save slots + settings live in localStorage; wipe just our keys.
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith('culquest_')) {
      localStorage.removeItem(key);
    }
  }
}

export async function getDevStorageReport(): Promise<{
  attempts: number;
  sessions: number;
  saves: number;
}> {
  const info = await getStorageInfo();
  const saves = getAllSaveSlots().filter(Boolean).length;
  return { ...info, saves };
}
