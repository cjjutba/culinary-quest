import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PixelBorder } from '@/components/PixelBorder';
import { PixelButton } from '@/components/PixelButton';
import { useSaveSlots } from '@/hooks/useSaveSlots';
import { useSettings } from '@/hooks/useSettings';
import type { SaveSlot, SaveSlotIndex } from '@/types';

const DISCLAIMER_KEY = 'culquest_seen_save_disclaimer_v1';

function formatPlayTime(seconds: number): string {
  const total = Math.floor(seconds);
  const h = Math.floor(total / 3600)
    .toString()
    .padStart(2, '0');
  const m = Math.floor((total % 3600) / 60)
    .toString()
    .padStart(2, '0');
  return `${h}:${m}`;
}

function SlotCard({
  slot,
  isCursor,
  index,
}: {
  slot: SaveSlot | null;
  isCursor: boolean;
  index: number;
}) {
  return (
    <div
      className={`relative flex-1 transition-transform ${isCursor ? 'translate-y-[-6px]' : ''}`}
    >
      {isCursor && (
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 text-ui-accent text-xl select-none">
          ▼
        </div>
      )}
      <PixelBorder tone={isCursor ? 'accent' : 'panel'} className="h-full">
        <div className="text-[10px] text-ui-dim mb-3">SLOT {index + 1}</div>
        {slot ? (
          <div className="space-y-2 text-[10px] leading-relaxed">
            <div className="text-ui-accent text-sm">{slot.playerName}</div>
            <div>WORLD: {slot.currentWorld.toUpperCase()}</div>
            <div>★ {slot.totalStars}</div>
            <div>TIME: {formatPlayTime(slot.playTimeSeconds)}</div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center min-h-[110px] text-ui-text">
            <div className="text-2xl text-ui-accent">+</div>
            <div className="text-[10px] mt-2">NEW FILE</div>
          </div>
        )}
      </PixelBorder>
    </div>
  );
}

export function SaveSelect() {
  const navigate = useNavigate();
  const { slots, create, remove } = useSaveSlots();
  const { update: updateSettings } = useSettings();
  const [cursor, setCursor] = useState<SaveSlotIndex>(0);
  const [naming, setNaming] = useState<{ index: SaveSlotIndex; value: string } | null>(null);
  const [showDisclaimer, setShowDisclaimer] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem(DISCLAIMER_KEY)) {
      setShowDisclaimer(true);
      localStorage.setItem(DISCLAIMER_KEY, '1');
    }
  }, []);

  const activeSlot = useMemo(() => slots[cursor], [slots, cursor]);

  useEffect(() => {
    if (naming) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        setCursor((c) => ((c + 2) % 3) as SaveSlotIndex);
      } else if (e.key === 'ArrowRight') {
        setCursor((c) => ((c + 1) % 3) as SaveSlotIndex);
      } else if (e.key === 'Enter') {
        if (activeSlot) {
          updateSettings({ currentSaveSlot: cursor });
          navigate('/play');
        } else {
          setNaming({ index: cursor, value: '' });
        }
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        if (activeSlot) {
          if (window.confirm(`Delete save "${activeSlot.playerName}"?`)) {
            remove(cursor);
          }
        }
      } else if (e.key === 'Escape') {
        navigate('/title');
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [activeSlot, cursor, naming, navigate, remove, updateSettings]);

  const confirmName = () => {
    if (!naming) return;
    const trimmed = naming.value.trim().toUpperCase().slice(0, 5);
    if (trimmed.length === 0) return;
    create(naming.index, trimmed, 0);
    updateSettings({ currentSaveSlot: naming.index });
    setNaming(null);
    navigate('/play');
  };

  return (
    <main className="h-full w-full flex flex-col items-center justify-center bg-ui-bg text-ui-text px-8 gap-10">
      <h1 className="text-2xl text-ui-accent tracking-widest">SELECT FILE</h1>

      <div className="flex gap-6 w-full max-w-5xl">
        {[0, 1, 2].map((i) => (
          <SlotCard
            key={i}
            slot={slots[i]}
            isCursor={cursor === i}
            index={i}
          />
        ))}
      </div>

      <p className="text-[10px] text-ui-dim tracking-wider">
        ← → SELECT · ENTER CONFIRM · DEL ERASE · ESC BACK
      </p>

      {naming && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
          <PixelBorder tone="accent" className="w-[420px]">
            <h2 className="text-ui-accent text-sm mb-4">ENTER NAME (5 MAX)</h2>
            <input
              autoFocus
              value={naming.value}
              maxLength={5}
              onChange={(e) =>
                setNaming({
                  index: naming.index,
                  value: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''),
                })
              }
              onKeyDown={(e) => {
                if (e.key === 'Enter') confirmName();
                else if (e.key === 'Escape') setNaming(null);
              }}
              className="w-full bg-ui-bg border-4 border-black px-3 py-3 text-sm text-ui-accent tracking-widest outline-none uppercase"
            />
            <div className="mt-4 flex gap-3 justify-end">
              <PixelButton variant="secondary" onClick={() => setNaming(null)}>
                CANCEL
              </PixelButton>
              <PixelButton onClick={confirmName}>BEGIN</PixelButton>
            </div>
          </PixelBorder>
        </div>
      )}

      {showDisclaimer && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 px-6">
          <PixelBorder tone="panel" className="max-w-md text-[10px] leading-relaxed">
            <p className="text-ui-accent text-xs mb-3">SAVE NOTICE</p>
            <p>
              Progress is saved on this browser only. Clearing browser data
              will erase your save.
            </p>
            <div className="mt-4 flex justify-end">
              <PixelButton onClick={() => setShowDisclaimer(false)}>
                OK
              </PixelButton>
            </div>
          </PixelBorder>
        </div>
      )}
    </main>
  );
}
