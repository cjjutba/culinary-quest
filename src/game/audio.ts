/**
 * Audio facade. Real .ogg/.mp3 files arrive in a later iteration; today every
 * call is a no-op so scene code can be written as if audio were live. Howler
 * is already in deps so we can swap the bodies later without touching scenes.
 */
export type SoundId =
  | 'block_hit_correct'
  | 'block_hit_wrong'
  | 'jump'
  | 'tool_emerge'
  | 'heart_lost'
  | 'level_complete'
  | 'star_earned'
  | 'menu_move'
  | 'menu_confirm';

export interface PlayOpts {
  volume?: number;
  rate?: number;
}

export function play(_id: SoundId, _opts?: PlayOpts): void {
  // intentionally empty
}

export function playMusic(_track: string): void {
  // intentionally empty
}

export function stopMusic(): void {
  // intentionally empty
}
