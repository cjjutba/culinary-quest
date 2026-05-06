import type { LevelConfig, LevelResult } from '@/types/gameplay';

interface GameplayState {
  queuedLevel: LevelConfig | null;
  currentSaveSlotIndex: number | null;
  lastResult: LevelResult | null;
  // Per-level runtime, reset on level start.
  score: number;
  hearts: number;
  streak: number;
  bestStreak: number;
  questionsAnswered: number;
  questionsCorrect: number;
  levelStartedAt: number;
  toolsCorrectThisRun: Set<string>;
  sessionId: number | null;
}

const state: GameplayState = {
  queuedLevel: null,
  currentSaveSlotIndex: null,
  lastResult: null,
  score: 0,
  hearts: 0,
  streak: 0,
  bestStreak: 0,
  questionsAnswered: 0,
  questionsCorrect: 0,
  levelStartedAt: 0,
  toolsCorrectThisRun: new Set(),
  sessionId: null,
};

export function queueLevel(level: LevelConfig, saveSlotIndex: number): void {
  state.queuedLevel = level;
  state.currentSaveSlotIndex = saveSlotIndex;
}

export function getQueuedLevel(): LevelConfig | null {
  return state.queuedLevel;
}

export function getCurrentSaveSlotIndex(): number | null {
  return state.currentSaveSlotIndex;
}

export function startLevelRuntime(level: LevelConfig): void {
  state.score = 0;
  state.hearts = level.startingHearts;
  state.streak = 0;
  state.bestStreak = 0;
  state.questionsAnswered = 0;
  state.questionsCorrect = 0;
  state.levelStartedAt = Date.now();
  state.toolsCorrectThisRun = new Set();
  state.sessionId = null;
}

export function getRuntime(): GameplayState {
  return state;
}

export function setLastResult(result: LevelResult): void {
  state.lastResult = result;
  state.queuedLevel = null;
}

export function getLastResult(): LevelResult | null {
  return state.lastResult;
}

export function clearQueuedLevel(): void {
  state.queuedLevel = null;
}
