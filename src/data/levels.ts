import type { LevelConfig } from '@/types/gameplay';

export const levels: LevelConfig[] = [
  {
    id: 'knife-2',
    worldId: 'knife',
    worldName: 'Knife Kingdom',
    levelNumber: 2,
    levelName: 'Block Puzzle',
    mechanic: 'block_puzzle',
    questionCount: 6,
    timeLimitSeconds: null,
    toolPool: [
      'chefs_knife',
      'paring_knife',
      'bread_knife',
      'cleaver',
      'cutting_board',
      'kitchen_shears',
    ],
    startingHearts: 3,
  },
];

export function getLevelById(id: string): LevelConfig | undefined {
  return levels.find((l) => l.id === id);
}
