import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PhaserGame } from '@/game/PhaserGame';
import { useSettings } from '@/hooks/useSettings';
import { getLastResult, getQueuedLevel } from '@/game/state';

export function Game() {
  const navigate = useNavigate();
  const { settings } = useSettings();

  useEffect(() => {
    if (settings.currentSaveSlot == null) {
      navigate('/save-select', { replace: true });
    }
  }, [settings.currentSaveSlot, navigate]);

  if (settings.currentSaveSlot == null) {
    return null;
  }

  // After a queued level finishes (Results fires exit) we route to /practice
  // so the user can retry quickly. The free-roam DemoScene exits to /title.
  // We use getQueuedLevel OR getLastResult because by the time Results emits
  // exit, queuedLevel has been cleared but lastResult is freshly set.
  const handleExit = () => {
    if (getQueuedLevel() || getLastResult()) {
      navigate('/practice');
    } else {
      navigate('/title');
    }
  };

  return (
    <main className="h-full w-full bg-black">
      <PhaserGame onExit={handleExit} />
    </main>
  );
}
