import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PixelBorder } from '@/components/PixelBorder';
import { PixelButton } from '@/components/PixelButton';

export function Codex() {
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') navigate('/title');
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [navigate]);

  return (
    <main className="h-full w-full flex flex-col items-center justify-center bg-ui-bg text-ui-text px-8 gap-8">
      <h1 className="text-2xl text-ui-accent tracking-widest">CODEX</h1>
      <PixelBorder tone="panel" className="max-w-2xl text-[11px] leading-relaxed">
        <p>No tools unlocked yet.</p>
        <p className="mt-3 text-ui-dim">
          Defeat levels to discover and catalog kitchen tools.
        </p>
      </PixelBorder>
      <PixelButton variant="secondary" onClick={() => navigate('/title')}>
        BACK (ESC)
      </PixelButton>
    </main>
  );
}
