import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const SPLASH_DURATION_MS = 2000;

export function Boot() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = window.setTimeout(() => navigate('/title'), SPLASH_DURATION_MS);
    const handler = () => navigate('/title');
    window.addEventListener('keydown', handler, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handler);
    };
  }, [navigate]);

  return (
    <main className="h-full w-full flex flex-col items-center justify-center bg-ui-bg text-ui-text">
      <div className="flex flex-col items-center gap-6">
        <div
          aria-hidden
          className="w-24 h-24 grid place-items-center bg-ui-panel border-4 border-ui-accent text-ui-accent text-2xl shadow-[6px_6px_0_0_#000]"
        >
          CQ
        </div>
        <p className="text-[10px] text-ui-dim tracking-widest">A THESIS PROJECT BY</p>
        <p className="text-sm tracking-wider">CJ JUTBA</p>
        <p className="text-[10px] text-ui-dim mt-8">PRESS ANY KEY</p>
      </div>
    </main>
  );
}
