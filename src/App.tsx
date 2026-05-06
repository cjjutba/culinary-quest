import { Navigate, Route, Routes } from 'react-router-dom';
import { useEffect } from 'react';
import { Boot } from '@/routes/Boot';
import { Title } from '@/routes/Title';
import { SaveSelect } from '@/routes/SaveSelect';
import { Game } from '@/routes/Game';
import { Codex } from '@/routes/Codex';
import { Settings } from '@/routes/Settings';
import { Practice } from '@/routes/Practice';
import { DevMenu } from '@/components/DevMenu';
import { useSettings } from '@/hooks/useSettings';
import { exportThesisData } from '@/storage';

export default function App() {
  const { settings } = useSettings();

  useEffect(() => {
    document.body.classList.toggle('crt-effect', settings.scanlinesEnabled);
  }, [settings.scanlinesEnabled]);

  // Surface the storage API on window for thesis-time manual QA from devtools.
  useEffect(() => {
    interface CulQuestWindow {
      __culquest__?: {
        export: () => Promise<string>;
      };
    }
    (window as unknown as CulQuestWindow).__culquest__ = {
      export: exportThesisData,
    };
  }, []);

  return (
    <>
      <Routes>
        <Route path="/" element={<Boot />} />
        <Route path="/title" element={<Title />} />
        <Route path="/save-select" element={<SaveSelect />} />
        <Route path="/play" element={<Game />} />
        <Route path="/practice" element={<Practice />} />
        <Route path="/codex" element={<Codex />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <DevMenu />
    </>
  );
}
