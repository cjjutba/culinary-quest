import type { LevelId, WorldId } from './index';

export interface Tool {
  id: string;
  name: string;
  worldId: WorldId;
  description: string;
  usedFor: string[];
  difficulty: 1 | 2 | 3;
}

export type Mechanic = 'tool_run' | 'block_puzzle' | 'recipe_rush' | 'boss';

export interface LevelConfig {
  id: LevelId;
  worldId: WorldId;
  worldName: string;
  levelNumber: 1 | 2 | 3 | 4;
  levelName: string;
  mechanic: Mechanic;
  questionCount: number;
  timeLimitSeconds: number | null;
  toolPool: string[];
  startingHearts: number;
}

export type QuestionType = 'find_tool' | 'find_use';

export interface QuestionPrompt {
  type: QuestionType;
  promptText: string;
  correctToolId: string;
  options: string[];
}

export type StarCount = 0 | 1 | 2 | 3;

export interface LevelResult {
  levelId: LevelId;
  saveSlotIndex: number;
  completed: boolean;
  score: number;
  stars: StarCount;
  questionsTotal: number;
  questionsCorrect: number;
  bestStreak: number;
  toolsNewlyUnlocked: string[];
  durationMs: number;
}
