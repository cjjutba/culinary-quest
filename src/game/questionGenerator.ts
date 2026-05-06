import type { QuestionPrompt, QuestionType } from '@/types/gameplay';
import { getToolById } from '@/data/tools';

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i]!;
    copy[i] = copy[j]!;
    copy[j] = tmp;
  }
  return copy;
}

/**
 * Builds a 4-option question. `avoidIds` keeps recently-used correct tools out
 * of the correct slot so the same answer doesn't repeat back-to-back.
 * Distractors are guaranteed distinct from the correct answer and from each
 * other; the caller can rely on `options.length === 4`.
 */
export function generateQuestion(
  toolPool: string[],
  avoidIds: string[] = [],
): QuestionPrompt {
  if (toolPool.length < 4) {
    throw new Error(
      `generateQuestion: toolPool needs >=4 entries, got ${toolPool.length}`,
    );
  }

  const eligible = toolPool.filter((id) => !avoidIds.includes(id));
  const correctPool = eligible.length >= 1 ? eligible : toolPool;
  const correctId = correctPool[Math.floor(Math.random() * correctPool.length)]!;

  const distractorPool = toolPool.filter((id) => id !== correctId);
  const distractors = shuffle(distractorPool).slice(0, 3);
  const options = shuffle([correctId, ...distractors]);

  const type: QuestionType = Math.random() < 0.6 ? 'find_tool' : 'find_use';
  const correctTool = getToolById(correctId);
  if (!correctTool) {
    throw new Error(`Tool "${correctId}" not found in registry`);
  }

  let promptText: string;
  if (type === 'find_tool') {
    promptText = `Hit the block with the ${correctTool.name.toUpperCase()}!`;
  } else {
    const useCase =
      correctTool.usedFor[
        Math.floor(Math.random() * correctTool.usedFor.length)
      ]!;
    promptText = `Which tool is used for ${useCase.toUpperCase()}?`;
  }

  return { type, promptText, correctToolId: correctId, options };
}
