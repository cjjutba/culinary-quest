import type { Tool } from '@/types/gameplay';
import type { WorldId } from '@/types';

export const tools: Tool[] = [
  {
    id: 'chefs_knife',
    name: "Chef's Knife",
    worldId: 'knife',
    description:
      'A versatile general-purpose knife with a wide blade, used for chopping, slicing, and mincing.',
    usedFor: ['chopping', 'slicing', 'mincing', 'dicing'],
    difficulty: 1,
  },
  {
    id: 'paring_knife',
    name: 'Paring Knife',
    worldId: 'knife',
    description:
      'A small knife used for delicate tasks like peeling and trimming.',
    usedFor: ['peeling', 'trimming', 'detail work'],
    difficulty: 1,
  },
  {
    id: 'bread_knife',
    name: 'Bread Knife',
    worldId: 'knife',
    description:
      'A knife with a long serrated blade used for cutting bread without crushing it.',
    usedFor: ['cutting bread', 'slicing tomatoes', 'cake'],
    difficulty: 1,
  },
  {
    id: 'cleaver',
    name: 'Cleaver',
    worldId: 'knife',
    description:
      'A heavy rectangular knife used for cutting through bone and tough vegetables.',
    usedFor: ['cutting bone', 'splitting', 'crushing garlic'],
    difficulty: 2,
  },
  {
    id: 'cutting_board',
    name: 'Cutting Board',
    worldId: 'knife',
    description:
      'A flat surface used to protect counters and provide a stable cutting area.',
    usedFor: ['surface for cutting', 'food prep', 'serving'],
    difficulty: 1,
  },
  {
    id: 'kitchen_shears',
    name: 'Kitchen Shears',
    worldId: 'knife',
    description:
      'Heavy-duty scissors for cutting herbs, poultry, and packaging.',
    usedFor: ['cutting herbs', 'trimming poultry', 'opening packages'],
    difficulty: 2,
  },
];

export function getToolById(id: string): Tool | undefined {
  return tools.find((t) => t.id === id);
}

export function getToolsByWorld(worldId: WorldId): Tool[] {
  return tools.filter((t) => t.worldId === worldId);
}
