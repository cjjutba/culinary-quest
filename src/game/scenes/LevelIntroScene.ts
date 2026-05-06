import Phaser from 'phaser';
import type { LevelConfig } from '@/types/gameplay';
import { GAME_HEIGHT, GAME_WIDTH } from '../constants';
import {
  getCurrentSaveSlotIndex,
  getQueuedLevel,
  getRuntime,
  startLevelRuntime,
} from '../state';
import { startSession } from '@/storage/analytics';
import { eventBus } from '@/lib/eventBus';

const SCENE_KEY = 'LevelIntroScene';
const HOLD_MS = 1800;
const FADE_MS = 400;

function drawHeart(
  scene: Phaser.Scene,
  x: number,
  y: number,
  size = 28,
): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  g.fillStyle(0xe63946, 1);
  const half = size / 2;
  // Two top circles + bottom triangle, centered on (x,y).
  g.fillCircle(x - half / 2, y - half / 4, half / 2);
  g.fillCircle(x + half / 2, y - half / 4, half / 2);
  g.fillTriangle(
    x - half,
    y,
    x + half,
    y,
    x,
    y + half,
  );
  g.lineStyle(2, 0x000000, 1);
  g.strokeCircle(x - half / 2, y - half / 4, half / 2);
  g.strokeCircle(x + half / 2, y - half / 4, half / 2);
  return g;
}

export class LevelIntroScene extends Phaser.Scene {
  private advanced = false;

  constructor() {
    super(SCENE_KEY);
  }

  create(): void {
    const level = getQueuedLevel();
    if (!level) {
      // Defensive: bounce back to the demo if we got here without a queue.
      this.scene.start('DemoScene');
      return;
    }
    const slotIndex = getCurrentSaveSlotIndex() ?? 0;

    startLevelRuntime(level);
    void startSession(slotIndex)
      .then((id) => {
        getRuntime().sessionId = id;
      })
      .catch((err: unknown) => {
        console.warn('[LevelIntroScene] startSession failed', err);
      });

    this.cameras.main.setBackgroundColor('#000000');

    const worldLine = `WORLD ${this.worldNumber(level)} - ${level.levelNumber}`;
    const worldText = this.add.text(GAME_WIDTH / 2, 180, worldLine, {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '20px',
      color: '#ffd60a',
    });
    worldText.setOrigin(0.5);

    const titleText = this.add.text(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2 - 20,
      level.levelName.toUpperCase(),
      {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '52px',
        color: '#f5f5f5',
      },
    );
    titleText.setOrigin(0.5);
    titleText.setShadow(4, 4, '#000', 0, true, true);

    const subText = this.add.text(
      GAME_WIDTH / 2,
      GAME_HEIGHT / 2 + 40,
      level.worldName.toUpperCase(),
      {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '14px',
        color: '#a3b18a',
      },
    );
    subText.setOrigin(0.5);

    const heartsY = GAME_HEIGHT / 2 + 130;
    const totalWidth = (level.startingHearts - 1) * 44;
    for (let i = 0; i < level.startingHearts; i += 1) {
      const x = GAME_WIDTH / 2 - totalWidth / 2 + i * 44;
      drawHeart(this, x, heartsY, 28);
    }

    const hint = this.add.text(
      GAME_WIDTH / 2,
      GAME_HEIGHT - 80,
      'PRESS SPACE TO BEGIN',
      {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '12px',
        color: '#888888',
      },
    );
    hint.setOrigin(0.5);

    this.input.keyboard?.on('keydown-SPACE', () => this.advance());
    this.input.keyboard?.on('keydown-ENTER', () => this.advance());

    this.time.delayedCall(HOLD_MS, () => this.advance());

    eventBus.emit('phaser:sceneChange', {
      from: 'PreloadScene',
      to: SCENE_KEY,
    });
  }

  private worldNumber(level: LevelConfig): number {
    const order = ['knife', 'measure', 'cookware', 'bake', 'gadget', 'master'];
    return order.indexOf(level.worldId) + 1;
  }

  private advance(): void {
    if (this.advanced) return;
    this.advanced = true;
    this.cameras.main.fadeOut(FADE_MS, 0, 0, 0);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.start('BlockPuzzleScene');
    });
  }
}
