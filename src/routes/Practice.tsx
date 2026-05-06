import { useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PixelBorder } from '@/components/PixelBorder';
import { PixelButton } from '@/components/PixelButton';
import { useSettings } from '@/hooks/useSettings';
import { useSaveSlots } from '@/hooks/useSaveSlots';
import { getLevelById } from '@/data/levels';
import { queueLevel, getLastResult } from '@/game/state';

export function Practice() {
  const navigate = useNavigate();
  const { settings } = useSettings();
  const { slots } = useSaveSlots();

  const slotIndex = settings.currentSaveSlot;
  const slot = slotIndex != null ? slots[slotIndex] : null;
  const lastResult = getLastResult();
  const knife2High = slot?.highScores['knife-2'] ?? 0;

  const start = useCallback(() => {
    if (slotIndex == null) {
      navigate('/save-select');
      return;
    }
    const level = getLevelById('knife-2');
    if (!level) return;
    queueLevel(level, slotIndex);
    navigate('/play');
  }, [navigate, slotIndex]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        start();
      } else if (e.key === 'Escape') {
        navigate('/title');
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [start, navigate]);

  return (
    <main className="h-full w-full flex flex-col items-center justify-center bg-ui-bg text-ui-text px-8 gap-10">
      <h1 className="text-2xl text-ui-accent tracking-widest">PRACTICE MODE</h1>

      <PixelBorder tone="panel" className="w-full max-w-xl">
        <div className="flex flex-col gap-4 items-center text-center">
          <div className="text-[10px] text-ui-dim tracking-widest">
            CURRENT FILE: {slot ? slot.playerName : '— NONE —'}
          </div>
          <div className="text-[10px] text-ui-dim tracking-widest">
            HIGH SCORE: {knife2High}
          </div>
          <PixelButton onClick={start} className="mt-2">
            PLAY: KNIFE KINGDOM — BLOCK PUZZLE
          </PixelButton>
          {lastResult && (
            <div className="mt-3 text-[10px] text-ui-success">
              LAST RUN: {lastResult.questionsCorrect}/{lastResult.questionsTotal}{' '}
              · {lastResult.score} PTS · {lastResult.stars}★
            </div>
          )}
        </div>
      </PixelBorder>

      <p className="text-[10px] text-ui-dim tracking-widest">
        ENTER TO BEGIN · ESC TO RETURN
      </p>
    </main>
  );
}
