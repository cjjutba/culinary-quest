import { useCallback, useEffect, useState } from 'react';
import type { AppSettings } from '@/types';
import { getSettings, patchSettings } from '@/storage/settings';

export function useSettings() {
  const [settings, setSettingsState] = useState<AppSettings>(() => getSettings());

  // Sync across tabs/components that mutate settings via storage events.
  useEffect(() => {
    const handler = (e: StorageEvent) => {
      if (e.key && e.key.startsWith('culquest_settings_')) {
        setSettingsState(getSettings());
      }
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);

  const update = useCallback((patch: Partial<AppSettings>) => {
    const next = patchSettings(patch);
    setSettingsState(next);
    return next;
  }, []);

  return { settings, update } as const;
}
