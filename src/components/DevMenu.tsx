import { useEffect, useState } from 'react';
import { PixelBorder } from './PixelBorder';
import { PixelButton } from './PixelButton';
import { useDevMenu } from '@/hooks/useDevMenu';
import {
  clearAllPersistentData,
  exportThesisData,
  getDevStorageReport,
} from '@/storage';

interface StorageReport {
  attempts: number;
  sessions: number;
  saves: number;
}

/**
 * Hidden dev overlay opened by Ctrl+Shift+D. Provides export + reset hooks
 * for thesis demos and manual QA.
 */
export function DevMenu() {
  const { open, close } = useDevMenu();
  const [report, setReport] = useState<StorageReport | null>(null);
  const [status, setStatus] = useState<string>('');

  useEffect(() => {
    if (!open) {
      setStatus('');
      return;
    }
    getDevStorageReport()
      .then(setReport)
      .catch(() => setReport(null));
  }, [open]);

  if (!open) return null;

  const handleExport = async () => {
    try {
      const filename = await exportThesisData();
      setStatus(`Exported: ${filename}`);
    } catch (err) {
      setStatus(`Export failed: ${(err as Error).message}`);
    }
  };

  const handleClear = async () => {
    if (!window.confirm('Wipe ALL Culinary Quest data? This cannot be undone.')) {
      return;
    }
    await clearAllPersistentData();
    setStatus('All data cleared.');
    setReport({ attempts: 0, sessions: 0, saves: 0 });
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <PixelBorder tone="accent" className="max-w-md w-full">
        <h2 className="text-ui-accent text-sm mb-4">DEV MENU</h2>
        <div className="text-[10px] leading-relaxed text-ui-text mb-5 space-y-1">
          <div>Saves used: {report?.saves ?? '...'} / 3</div>
          <div>Attempts logged: {report?.attempts ?? '...'}</div>
          <div>Sessions logged: {report?.sessions ?? '...'}</div>
        </div>
        <div className="flex flex-col gap-2">
          <PixelButton onClick={handleExport}>EXPORT THESIS DATA</PixelButton>
          <PixelButton variant="secondary" onClick={() => getDevStorageReport().then(setReport)}>
            REFRESH STORAGE INFO
          </PixelButton>
          <PixelButton variant="danger" onClick={handleClear}>
            CLEAR ALL DATA
          </PixelButton>
          <PixelButton variant="secondary" onClick={close}>CLOSE (ESC)</PixelButton>
        </div>
        {status && (
          <p className="mt-4 text-[10px] text-ui-success">{status}</p>
        )}
      </PixelBorder>
    </div>
  );
}
