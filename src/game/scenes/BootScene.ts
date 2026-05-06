import Phaser from 'phaser';
import { SCENE_KEYS } from '../constants';

/**
 * Earliest scene. Currently a no-op pass-through to PreloadScene; later this
 * is where we'd warm caches, set up plugins, or render an early splash.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.BOOT);
  }

  create(): void {
    this.scene.start(SCENE_KEYS.PRELOAD);
  }
}
