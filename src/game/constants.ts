export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

export const TILE_SIZE = 32;

export const PLAYER = {
  SPEED: 220,
  JUMP_VELOCITY: 540,
  WIDTH: 32,
  HEIGHT: 48,
};

export const SCENE_KEYS = {
  BOOT: 'BootScene',
  PRELOAD: 'PreloadScene',
  DEMO: 'DemoScene',
} as const;

export const TEXTURE_KEYS = {
  CHEF: 'tex_chef',
  GROUND: 'tex_ground',
} as const;
