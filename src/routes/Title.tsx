import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export function Title() {
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'p' || e.key === 'P') {
        navigate('/practice');
        return;
      }
      if (e.key === 'Enter' || e.key === ' ' || /^[a-zA-Z0-9]$/.test(e.key)) {
        navigate('/save-select');
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [navigate]);

  return (
    <main className="h-full w-full flex flex-col items-center justify-center bg-ui-bg text-ui-text relative">
      <div
        aria-hidden
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 20%, rgba(255,214,10,0.15) 0, transparent 35%), radial-gradient(circle at 80% 70%, rgba(58,90,64,0.25) 0, transparent 40%)',
        }}
      />
      <div className="relative flex flex-col items-center gap-8">
        <h1 className="text-3xl md:text-5xl text-ui-accent tracking-widest text-center leading-relaxed drop-shadow-[4px_4px_0_#000]">
          CULINARY
          <br />
          QUEST
        </h1>
        <p className="text-[10px] text-ui-dim tracking-widest">
          KITCHEN TOOLS · WORLD ADVENTURE
        </p>
        <div className="mt-12 flex flex-col items-center gap-3">
          <p className="text-xs text-ui-text animate-blink-slow tracking-widest">
            PRESS ENTER TO START
          </p>
          <nav className="flex gap-4 text-[10px] text-ui-dim">
            <a href="/codex" className="hover:text-ui-accent">
              CODEX
            </a>
            <span>·</span>
            <a href="/settings" className="hover:text-ui-accent">
              SETTINGS
            </a>
          </nav>
        </div>
      </div>
      <div className="absolute bottom-14 text-[8px] text-ui-dim tracking-widest">
        PRESS P FOR PRACTICE
      </div>
      <footer className="absolute bottom-6 text-[8px] text-ui-dim tracking-widest">
        © CJ JUTBA 2026
      </footer>
    </main>
  );
}
