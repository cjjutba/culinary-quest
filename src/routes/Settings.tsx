import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PixelBorder } from '@/components/PixelBorder';
import { PixelButton } from '@/components/PixelButton';
import { useSettings } from '@/hooks/useSettings';

function Toggle({
  label,
  enabled,
  onToggle,
}: {
  label: string;
  enabled: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      onClick={onToggle}
      className="w-full flex items-center justify-between py-3 px-4 bg-ui-bg border-4 border-black hover:border-ui-accent transition-colors"
    >
      <span className="text-[11px] tracking-wider">{label}</span>
      <span
        className={`text-[11px] px-3 py-1 ${
          enabled
            ? 'bg-ui-success text-ui-bg'
            : 'bg-ui-panel text-ui-dim border border-ui-dim'
        }`}
      >
        {enabled ? 'ON' : 'OFF'}
      </span>
    </button>
  );
}

export function Settings() {
  const navigate = useNavigate();
  const { settings, update } = useSettings();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') navigate('/title');
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [navigate]);

  return (
    <main className="h-full w-full flex flex-col items-center justify-center bg-ui-bg text-ui-text px-8 gap-8">
      <h1 className="text-2xl text-ui-accent tracking-widest">SETTINGS</h1>

      <PixelBorder tone="panel" className="w-full max-w-md">
        <div className="flex flex-col gap-3">
          <Toggle
            label="SOUND FX"
            enabled={settings.soundEnabled}
            onToggle={() => update({ soundEnabled: !settings.soundEnabled })}
          />
          <Toggle
            label="MUSIC"
            enabled={settings.musicEnabled}
            onToggle={() => update({ musicEnabled: !settings.musicEnabled })}
          />
          <Toggle
            label="CRT SCANLINES"
            enabled={settings.scanlinesEnabled}
            onToggle={() =>
              update({ scanlinesEnabled: !settings.scanlinesEnabled })
            }
          />
          <div className="flex items-center justify-between py-3 px-4 bg-ui-bg border-4 border-black">
            <span className="text-[11px] tracking-wider">VOLUME</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(settings.masterVolume * 100)}
              onChange={(e) =>
                update({ masterVolume: Number(e.target.value) / 100 })
              }
              className="w-32 accent-ui-accent"
            />
          </div>
        </div>
      </PixelBorder>

      <PixelButton variant="secondary" onClick={() => navigate('/title')}>
        BACK (ESC)
      </PixelButton>
    </main>
  );
}
