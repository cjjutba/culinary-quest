import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../constants';
import { getLastResult } from '../state';
import { renderTool } from '../sprites/toolRenderers';
import { play } from '../audio';
import { eventBus } from '@/lib/eventBus';

const SCENE_KEY = 'ResultsScene';

function formatTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function drawStar(
  scene: Phaser.Scene,
  x: number,
  y: number,
  filled: boolean,
  size = 36,
): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  const fill = filled ? 0xffd60a : 0x444444;
  const stroke = filled ? 0x6b4f00 : 0x222222;
  const pts: { x: number; y: number }[] = [];
  // 5-pointed star polygon.
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? size / 2 : size / 4;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    pts.push({ x: x + Math.cos(angle) * r, y: y + Math.sin(angle) * r });
  }
  g.fillStyle(fill, 1);
  g.lineStyle(2, stroke, 1);
  g.beginPath();
  g.moveTo(pts[0]!.x, pts[0]!.y);
  for (let i = 1; i < pts.length; i += 1) {
    g.lineTo(pts[i]!.x, pts[i]!.y);
  }
  g.closePath();
  g.fillPath();
  g.strokePath();
  return g;
}

export class ResultsScene extends Phaser.Scene {
  private exited = false;

  constructor() {
    super(SCENE_KEY);
  }

  create(): void {
    const result = getLastResult();
    if (!result) {
      eventBus.emit('phaser:exit', undefined);
      return;
    }

    this.cameras.main.setBackgroundColor('#000000');

    const heading = this.add.text(
      GAME_WIDTH / 2,
      90,
      result.completed ? 'LEVEL COMPLETE!' : 'OUT OF HEARTS',
      {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '36px',
        color: result.completed ? '#ffd60a' : '#e63946',
      },
    );
    heading.setOrigin(0.5);
    heading.setShadow(3, 3, '#000', 0, true, true);

    // Stars row, fade in left to right.
    const starY = 200;
    const starSpacing = 70;
    const starStartX = GAME_WIDTH / 2 - starSpacing;
    for (let i = 0; i < 3; i += 1) {
      const x = starStartX + i * starSpacing;
      // Always draw the empty outline so the row reads as 3 stars.
      drawStar(this, x, starY, false, 48);
    }
    for (let i = 0; i < result.stars; i += 1) {
      const x = starStartX + i * starSpacing;
      const star = drawStar(this, x, starY, true, 48);
      star.setAlpha(0);
      star.setScale(0.4);
      this.time.delayedCall(400 + i * 300, () => {
        play('star_earned');
        this.tweens.add({
          targets: star,
          alpha: 1,
          scale: 1,
          duration: 250,
          ease: 'Back.Out',
        });
      });
    }

    // Score count-up
    const scoreText = this.add.text(GAME_WIDTH / 2, 290, 'SCORE 0', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '32px',
      color: '#ffffff',
    });
    scoreText.setOrigin(0.5);
    scoreText.setShadow(2, 2, '#000', 0, true, true);
    const target = { v: 0 };
    this.tweens.add({
      targets: target,
      v: result.score,
      duration: 800,
      ease: 'Linear',
      onUpdate: () => scoreText.setText(`SCORE ${Math.round(target.v)}`),
    });

    // Stat lines, staggered
    const stats = [
      `ACCURACY: ${result.questionsCorrect} / ${result.questionsTotal}`,
      `BEST STREAK: ${result.bestStreak}`,
      `TIME: ${formatTime(result.durationMs)}`,
    ];
    stats.forEach((line, i) => {
      const t = this.add.text(GAME_WIDTH / 2, 360 + i * 36, line, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '14px',
        color: '#a3b18a',
      });
      t.setOrigin(0.5);
      t.setAlpha(0);
      this.tweens.add({
        targets: t,
        alpha: 1,
        duration: 200,
        delay: 800 + i * 200,
      });
    });

    // Tools unlocked
    if (result.toolsNewlyUnlocked.length > 0) {
      const sectionY = 500;
      const label = this.add.text(GAME_WIDTH / 2, sectionY, 'TOOLS UNLOCKED', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '14px',
        color: '#ffd60a',
      });
      label.setOrigin(0.5);
      const total = result.toolsNewlyUnlocked.length;
      const spacing = 110;
      const startX = GAME_WIDTH / 2 - ((total - 1) * spacing) / 2;
      result.toolsNewlyUnlocked.forEach((toolId, i) => {
        const c = renderTool(this, toolId, startX + i * spacing, sectionY + 60);
        c.setAlpha(0);
        this.tweens.add({
          targets: c,
          alpha: 1,
          duration: 250,
          delay: 1500 + i * 200,
        });
      });
    }

    const cont = this.add.text(
      GAME_WIDTH / 2,
      GAME_HEIGHT - 60,
      'PRESS ENTER TO CONTINUE',
      {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '14px',
        color: '#ffffff',
      },
    );
    cont.setOrigin(0.5);
    this.tweens.add({
      targets: cont,
      alpha: { from: 1, to: 0.3 },
      duration: 700,
      yoyo: true,
      repeat: -1,
    });

    const handler = () => this.exit();
    this.input.keyboard?.on('keydown-ENTER', handler);
    this.input.keyboard?.on('keydown-SPACE', handler);
    this.input.keyboard?.on('keydown-ESC', handler);

    play('level_complete');

    eventBus.emit('phaser:sceneChange', {
      from: 'BlockPuzzleScene',
      to: SCENE_KEY,
    });
  }

  private exit(): void {
    if (this.exited) return;
    this.exited = true;
    eventBus.emit('phaser:exit', undefined);
  }
}
