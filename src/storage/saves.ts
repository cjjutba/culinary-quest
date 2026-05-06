import type { AvatarId, LevelId, SaveSlot, SaveSlotIndex, WorldId } from '@/types';
import type { LevelResult, StarCount } from '@/types/gameplay';
import { SAVE_KEY_PREFIX, SAVE_SLOT_COUNT } from './schema';

const WORLD_IDS: WorldId[] = [
  'knife',
  'measure',
  'cookware',
  'bake',
  'gadget',
  'master',
];

function emptyHighScores(): Record<LevelId, number> {
  const out = {} as Record<LevelId, number>;
  for (const w of WORLD_IDS) {
    for (const n of [1, 2, 3, 4] as const) {
      out[`${w}-${n}` as LevelId] = 0;
    }
  }
  return out;
}

function emptyLevelStars(): Record<LevelId, StarCount> {
  const out = {} as Record<LevelId, StarCount>;
  for (const w of WORLD_IDS) {
    for (const n of [1, 2, 3, 4] as const) {
      out[`${w}-${n}` as LevelId] = 0;
    }
  }
  return out;
}

function keyFor(index: SaveSlotIndex): string {
  return `${SAVE_KEY_PREFIX}${index}`;
}

export function getSaveSlot(index: SaveSlotIndex): SaveSlot | null {
  try {
    const raw = localStorage.getItem(keyFor(index));
    if (!raw) return null;
    return JSON.parse(raw) as SaveSlot;
  } catch {
    return null;
  }
}

export function setSaveSlot(slot: SaveSlot): SaveSlot {
  const next: SaveSlot = { ...slot, lastPlayedAt: Date.now() };
  localStorage.setItem(keyFor(next.slotIndex), JSON.stringify(next));
  return next;
}

export function deleteSaveSlot(index: SaveSlotIndex): void {
  localStorage.removeItem(keyFor(index));
}

export function getAllSaveSlots(): (SaveSlot | null)[] {
  const slots: (SaveSlot | null)[] = [];
  for (let i = 0; i < SAVE_SLOT_COUNT; i += 1) {
    slots.push(getSaveSlot(i as SaveSlotIndex));
  }
  return slots;
}

export function createNewSave(
  index: SaveSlotIndex,
  name: string,
  avatarId: AvatarId,
): SaveSlot {
  const now = Date.now();
  const slot: SaveSlot = {
    slotIndex: index,
    playerName: name.slice(0, 5).toUpperCase(),
    avatarId,
    currentWorld: 'knife',
    worldsCleared: [],
    totalStars: 0,
    totalCoins: 0,
    badges: [],
    hearts: 3,
    playTimeSeconds: 0,
    createdAt: now,
    lastPlayedAt: now,
    toolsUnlocked: [],
    highScores: emptyHighScores(),
    levelStars: emptyLevelStars(),
  };
  return setSaveSlot(slot);
}

/**
 * Idempotent post-level merge. Replaying a level cannot duplicate stars or
 * unlocked tools; replaying with a worse score leaves high scores untouched.
 *
 * Stars are tracked per-level via `levelStars` so we can compute the delta
 * to apply to `totalStars` (best-only). Existing saves that pre-date this
 * field are healed in-place by defaulting missing entries to 0.
 */
export function updateSaveAfterLevel(
  slotIndex: SaveSlotIndex,
  result: LevelResult,
): SaveSlot | null {
  const save = getSaveSlot(slotIndex);
  if (!save) return null;

  const existingLevelStars = save.levelStars ?? emptyLevelStars();
  const previousStars: StarCount = existingLevelStars[result.levelId] ?? 0;
  const bestStars: StarCount = (Math.max(previousStars, result.stars) as StarCount);
  const totalStarsDelta = bestStars - previousStars;

  const previousHigh = save.highScores[result.levelId] ?? 0;
  const newHigh = Math.max(previousHigh, result.score);

  const mergedTools = [...save.toolsUnlocked];
  for (const id of result.toolsNewlyUnlocked) {
    if (!mergedTools.includes(id)) mergedTools.push(id);
  }

  const updated: SaveSlot = {
    ...save,
    toolsUnlocked: mergedTools,
    highScores: { ...save.highScores, [result.levelId]: newHigh },
    levelStars: { ...existingLevelStars, [result.levelId]: bestStars },
    totalStars: save.totalStars + totalStarsDelta,
    lastPlayedAt: Date.now(),
    playTimeSeconds:
      save.playTimeSeconds + Math.max(0, Math.floor(result.durationMs / 1000)),
  };

  return setSaveSlot(updated);
}
