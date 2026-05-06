import { useCallback, useEffect, useRef, useState } from 'react';
import { PixelBorder } from './PixelBorder';

interface DialogBoxProps {
  text: string;
  speakerName?: string;
  charDelayMs?: number;
  onCharacter?: (char: string) => void;
  onComplete?: () => void;
  onAdvance?: () => void;
}

/**
 * Types text character-by-character with a per-character callback we'll later
 * wire to a beep SFX. Pressing any key either fast-completes the line or
 * advances when fully shown.
 */
export function DialogBox({
  text,
  speakerName,
  charDelayMs = 35,
  onCharacter,
  onComplete,
  onAdvance,
}: DialogBoxProps) {
  const [shown, setShown] = useState('');
  const indexRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  const finish = useCallback(() => {
    setShown(text);
    indexRef.current = text.length;
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    onComplete?.();
  }, [text, onComplete]);

  useEffect(() => {
    setShown('');
    indexRef.current = 0;

    const tick = () => {
      const i = indexRef.current;
      if (i >= text.length) {
        onComplete?.();
        return;
      }
      const ch = text[i];
      indexRef.current = i + 1;
      setShown(text.slice(0, i + 1));
      if (ch && ch !== ' ') onCharacter?.(ch);
      timerRef.current = window.setTimeout(tick, charDelayMs);
    };

    timerRef.current = window.setTimeout(tick, charDelayMs);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [text, charDelayMs, onCharacter, onComplete]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'z' || e.key === 'Z') {
        if (indexRef.current < text.length) finish();
        else onAdvance?.();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [text, finish, onAdvance]);

  return (
    <PixelBorder tone="accent" className="w-full max-w-3xl">
      {speakerName && (
        <div className="text-ui-accent text-[10px] mb-3">{speakerName}</div>
      )}
      <p className="text-ui-text text-sm leading-relaxed min-h-[3.5rem]">
        {shown}
        <span className="ml-1 inline-block w-2 h-4 bg-ui-text animate-blink-slow align-middle" />
      </p>
    </PixelBorder>
  );
}
