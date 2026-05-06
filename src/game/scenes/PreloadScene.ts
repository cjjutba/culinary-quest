import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH, SCENE_KEYS, TEXTURE_KEYS } from '../constants';
import { getQueuedLevel } from '../state';

/**
 * Generates placeholder textures procedurally so we can validate the pipeline
 * without requiring real sprite assets yet. Real art replaces these later.
 */
export class PreloadScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.PRELOAD);
  }

  preload(): void {
    const loading = this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'LOADING', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '32px',
      color: '#ffd60a',
    });
    loading.setOrigin(0.5);

    // Build a cute 32x48 chef placeholder via Phaser.Graphics, then bake it
    // into a texture key the rest of the game can reference like a real sprite.
    const chefGfx = this.make.graphics({ x: 0, y: 0 }, false);
    // Body
    chefGfx.fillStyle(0xffffff, 1);
    chefGfx.fillRect(4, 16, 24, 24);
    // Hat
    chefGfx.fillStyle(0xf5f5f5, 1);
    chefGfx.fillRect(6, 0, 20, 14);
    chefGfx.fillRect(2, 8, 28, 8);
    // Face
    chefGfx.fillStyle(0xf2c5a3, 1);
    chefGfx.fillRect(8, 14, 16, 8);
    // Eyes
    chefGfx.fillStyle(0x000000, 1);
    chefGfx.fillRect(11, 17, 2, 2);
    chefGfx.fillRect(19, 17, 2, 2);
    // Belt
    chefGfx.fillStyle(0x1a1a2e, 1);
    chefGfx.fillRect(4, 32, 24, 4);
    // Boots
    chefGfx.fillStyle(0x22223b, 1);
    chefGfx.fillRect(4, 40, 10, 8);
    chefGfx.fillRect(18, 40, 10, 8);
    chefGfx.generateTexture(TEXTURE_KEYS.CHEF, 32, 48);
    chefGfx.destroy();

    // Ground tile: 32x32 brick pattern.
    const groundGfx = this.make.graphics({ x: 0, y: 0 }, false);
    groundGfx.fillStyle(0x3a5a40, 1);
    groundGfx.fillRect(0, 0, 32, 32);
    groundGfx.fillStyle(0x588157, 1);
    groundGfx.fillRect(0, 0, 32, 6);
    groundGfx.fillStyle(0x1a3320, 1);
    groundGfx.fillRect(0, 30, 32, 2);
    groundGfx.fillRect(0, 0, 2, 32);
    groundGfx.fillRect(30, 0, 2, 32);
    groundGfx.generateTexture(TEXTURE_KEYS.GROUND, 32, 32);
    groundGfx.destroy();
  }

  create(): void {
    if (getQueuedLevel()) {
      this.scene.start('LevelIntroScene');
      return;
    }
    this.scene.start(SCENE_KEYS.DEMO);
  }
}
