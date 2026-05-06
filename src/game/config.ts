import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from './constants';
import { BootScene } from './scenes/BootScene';
import { PreloadScene } from './scenes/PreloadScene';
import { DemoScene } from './scenes/DemoScene';
import { LevelIntroScene } from './scenes/LevelIntroScene';
import { BlockPuzzleScene } from './scenes/BlockPuzzleScene';
import { ResultsScene } from './scenes/ResultsScene';

export function buildPhaserConfig(parent: HTMLElement): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    parent,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: '#0a0a0f',
    pixelArt: true,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: 1000 },
        debug: false,
      },
    },
    input: {
      keyboard: true,
      gamepad: false,
      mouse: false,
      touch: false,
    },
    scene: [
      BootScene,
      PreloadScene,
      DemoScene,
      LevelIntroScene,
      BlockPuzzleScene,
      ResultsScene,
    ],
  };
}
