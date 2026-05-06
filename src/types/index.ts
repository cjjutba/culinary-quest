export type WorldId =
  | 'knife'
  | 'measure'
  | 'cookware'
  | 'bake'
  | 'gadget'
  | 'master';

export type LevelId = `${WorldId}-${1 | 2 | 3 | 4}`;

export type SaveSlotIndex = 0 | 1 | 2;
export type AvatarId = 0 | 1 | 2 | 3;

export interface SaveSlot {
  slotIndex: SaveSlotIndex;
  playerName: string;
  avatarId: AvatarId;
  currentWorld: WorldId;
  worldsCleared: WorldId[];
  totalStars: number;
  totalCoins: number;
  badges: string[];
  hearts: number;
  playTimeSeconds: number;
  createdAt: number;
  lastPlayedAt: number;
  toolsUnlocked: string[];
  highScores: Record<LevelId, number>;
  levelStars: Record<LevelId, 0 | 1 | 2 | 3>;
}

export interface AppSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  scanlinesEnabled: boolean;
  currentSaveSlot: SaveSlotIndex | null;
  masterVolume: number;
}

export interface AttemptRecord {
  id?: number;
  saveSlotIndex: number;
  timestamp: number;
  worldId: WorldId;
  levelId: LevelId;
  toolPromptedId: string;
  toolAnsweredId: string | null;
  wasCorrect: boolean;
  timeTakenMs: number;
}

export interface SessionRecord {
  id?: number;
  saveSlotIndex: number;
  startedAt: number;
  endedAt: number | null;
  levelsPlayed: LevelId[];
  scoreGained: number;
}

export * from './gameplay';

export interface ThesisExportPayload {
  exportedAt: string;
  schemaVersion: 1;
  settings: AppSettings;
  saves: (SaveSlot | null)[];
  attempts: AttemptRecord[];
  sessions: SessionRecord[];
}
