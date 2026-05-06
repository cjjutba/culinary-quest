import type { StarCount } from '@/types/gameplay';

const BASE_POINTS = 100;
const FAST_BONUS = 50; // <= 3000 ms
const QUICK_BONUS = 25; // <= 5000 ms

export function streakMultiplier(streak: number): number {
  if (streak >= 8) return 3;
  if (streak >= 5) return 2;
  if (streak >= 3) return 1.5;
  return 1;
}

export function pointsForAnswer(timeTakenMs: number, streak: number): number {
  let points = BASE_POINTS;
  if (timeTakenMs <= 3000) points += FAST_BONUS;
  else if (timeTakenMs <= 5000) points += QUICK_BONUS;
  return Math.round(points * streakMultiplier(streak));
}

export function starsEarned(
  questionsTotal: number,
  questionsCorrect: number,
  completed: boolean,
): StarCount {
  if (!completed) return 0;
  if (questionsTotal <= 0) return 0;
  const accuracy = questionsCorrect / questionsTotal;
  if (accuracy >= 1.0) return 3;
  if (accuracy >= 0.8) return 2;
  if (accuracy > 0) return 1;
  return 0;
}
