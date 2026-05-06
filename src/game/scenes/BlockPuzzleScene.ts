import Phaser from 'phaser';
import type { LevelConfig, QuestionPrompt } from '@/types/gameplay';
import { GAME_HEIGHT, GAME_WIDTH } from '../constants';
import { getQueuedLevel, getCurrentSaveSlotIndex, getRuntime } from '../state';
import { generateQuestion } from '../questionGenerator';
import { renderChef } from '../sprites/chefRenderer';
import { renderTool } from '../sprites/toolRenderers';
import { endSession, logAttempt } from '@/storage/analytics';
import { play } from '../audio';
import { pointsForAnswer, starsEarned } from '../scoring';
import { getSaveSlot, updateSaveAfterLevel } from '@/storage/saves';
import { setLastResult } from '../state';
import { eventBus } from '@/lib/eventBus';
import type { LevelResult } from '@/types/gameplay';

const SCENE_KEY = 'BlockPuzzleScene';

const BLOCK_SIZE = 64;
const BLOCK_SPACING = 96;
const BLOCK_ROW_Y = 380;
const GROUND_Y = 600;
const PLAYER_X = 640;
const PLAYER_START_Y = 550;
const PLAYER_SPEED = 200;
const JUMP_VELOCITY = 550;
const GRAVITY_Y = 1000;

interface BlockEntry {
  rect: Phaser.GameObjects.Rectangle;
  qmark: Phaser.GameObjects.Text;
  toolId: string;
  used: boolean;
  homeY: number;
}

export class BlockPuzzleScene extends Phaser.Scene {
  private level!: LevelConfig;
  private slotIndex = 0;

  private player!: Phaser.GameObjects.Container;
  private playerBody!: Phaser.Physics.Arcade.Body;

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private spaceKey!: Phaser.Input.Keyboard.Key;
  private escKey!: Phaser.Input.Keyboard.Key;

  private banner!: Phaser.GameObjects.Container;
  private bannerText!: Phaser.GameObjects.Text;

  private hudScore!: Phaser.GameObjects.Text;
  private hudStreak!: Phaser.GameObjects.Text;
  private hudHearts: Phaser.GameObjects.Graphics[] = [];

  private blocks: BlockEntry[] = [];
  private currentQuestion: QuestionPrompt | null = null;
  private questionStartedAt = 0;
  private locked = true;
  private ended = false;
  private recentlyUsedCorrect: string[] = [];
  private displayedScore = 0;

  constructor() {
    super(SCENE_KEY);
  }

  create(): void {
    const level = getQueuedLevel();
    if (!level) {
      this.scene.start('DemoScene');
      return;
    }
    this.level = level;
    this.slotIndex = getCurrentSaveSlotIndex() ?? 0;

    this.physics.world.gravity.y = GRAVITY_Y;
    this.cameras.main.setBackgroundColor('#a3b18a'); // sky (knife.accent)
    this.drawBackground();

    this.buildBanner();
    this.buildHUD();
    this.buildBlocks();
    this.buildPlayer();
    this.buildGround();

    this.cursors = this.input.keyboard!.createCursorKeys();
    this.spaceKey = this.input.keyboard!.addKey(
      Phaser.Input.Keyboard.KeyCodes.SPACE,
    );
    this.escKey = this.input.keyboard!.addKey(
      Phaser.Input.Keyboard.KeyCodes.ESC,
    );

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.keyboard?.removeKey(this.spaceKey);
      this.input.keyboard?.removeKey(this.escKey);
    });

    eventBus.emit('phaser:sceneChange', {
      from: 'LevelIntroScene',
      to: SCENE_KEY,
    });

    // Brief delay so the scene is visible before first question slides in.
    this.time.delayedCall(250, () => this.advanceQuestion(true));
  }

  private drawBackground(): void {
    // A subtle horizontal stripe gives the flat sky a hint of texture.
    const stripe = this.add.graphics();
    stripe.fillStyle(0x588157, 0.35);
    stripe.fillRect(0, 220, GAME_WIDTH, 80);
  }

  private buildBanner(): void {
    this.banner = this.add.container(0, -80);
    const bg = this.add.graphics();
    bg.fillStyle(0x1a1a2e, 1);
    bg.fillRect(0, 0, GAME_WIDTH, 80);
    bg.fillStyle(0xffd60a, 1);
    bg.fillRect(0, 76, GAME_WIDTH, 4);
    this.bannerText = this.add.text(GAME_WIDTH / 2, 40, '', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '20px',
      color: '#ffffff',
      align: 'center',
      wordWrap: { width: GAME_WIDTH - 64 },
    });
    this.bannerText.setOrigin(0.5);
    this.banner.add(bg);
    this.banner.add(this.bannerText);
    this.banner.setDepth(20);
  }

  private buildHUD(): void {
    const scoreShadow = this.add.text(GAME_WIDTH - 22, 22, 'SCORE 0', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '20px',
      color: '#000000',
    });
    scoreShadow.setOrigin(1, 0);
    scoreShadow.setDepth(30);
    this.hudScore = this.add.text(GAME_WIDTH - 24, 20, 'SCORE 0', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '20px',
      color: '#ffffff',
    });
    this.hudScore.setOrigin(1, 0);
    this.hudScore.setDepth(31);
    // Keep both layers in sync with one update path.
    this.hudScore.setData('shadow', scoreShadow);

    this.hudStreak = this.add.text(GAME_WIDTH / 2, 100, '', {
      fontFamily: '"Press Start 2P", monospace',
      fontSize: '18px',
      color: '#ffd60a',
    });
    this.hudStreak.setOrigin(0.5);
    this.hudStreak.setDepth(31);
    this.hudStreak.setVisible(false);

    this.hudHearts = [];
    for (let i = 0; i < this.level.startingHearts; i += 1) {
      const heart = this.drawHUDHeart(24 + i * 40, 32, 28);
      heart.setDepth(31);
      this.hudHearts.push(heart);
    }
  }

  private drawHUDHeart(
    x: number,
    y: number,
    size: number,
  ): Phaser.GameObjects.Graphics {
    const g = this.add.graphics();
    const half = size / 2;
    g.fillStyle(0xe63946, 1);
    g.fillCircle(x - half / 2, y - half / 4, half / 2);
    g.fillCircle(x + half / 2, y - half / 4, half / 2);
    g.fillTriangle(x - half, y, x + half, y, x, y + half);
    g.lineStyle(2, 0x000000, 1);
    g.strokeCircle(x - half / 2, y - half / 4, half / 2);
    g.strokeCircle(x + half / 2, y - half / 4, half / 2);
    return g;
  }

  private buildBlocks(): void {
    const total = 4;
    const totalW = (total - 1) * BLOCK_SPACING;
    const startX = GAME_WIDTH / 2 - totalW / 2;
    for (let i = 0; i < total; i += 1) {
      const x = startX + i * BLOCK_SPACING;
      const rect = this.add.rectangle(x, BLOCK_ROW_Y, BLOCK_SIZE, BLOCK_SIZE, 0xf4a261);
      rect.setStrokeStyle(4, 0x6a4023);
      this.physics.add.existing(rect, true);
      const qmark = this.add.text(x, BLOCK_ROW_Y, '?', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '32px',
        color: '#1a1a2e',
      });
      qmark.setOrigin(0.5);
      this.blocks.push({
        rect,
        qmark,
        toolId: '',
        used: false,
        homeY: BLOCK_ROW_Y,
      });
    }
  }

  private buildPlayer(): void {
    this.player = renderChef(this, PLAYER_X, PLAYER_START_Y);
    this.physics.add.existing(this.player);
    this.playerBody = this.player.body as Phaser.Physics.Arcade.Body;
    this.playerBody.setSize(28, 48);
    this.playerBody.setOffset(-14, -24);
    this.playerBody.setCollideWorldBounds(true);
    this.playerBody.setMaxVelocity(PLAYER_SPEED, 1500);

    for (const block of this.blocks) {
      this.physics.add.collider(this.player, block.rect, () => {
        this.onBlockHit(block);
      });
    }
  }

  private buildGround(): void {
    const ground = this.add.graphics();
    ground.fillStyle(0x3a5a40, 1);
    ground.fillRect(0, GROUND_Y, GAME_WIDTH, GAME_HEIGHT - GROUND_Y);
    ground.fillStyle(0x588157, 1);
    ground.fillRect(0, GROUND_Y, GAME_WIDTH, 6);
    ground.fillStyle(0x1a3320, 1);
    for (let x = 0; x < GAME_WIDTH; x += 64) {
      ground.fillRect(x, GROUND_Y + 18, 32, 2);
    }

    const groundCollider = this.add.rectangle(
      GAME_WIDTH / 2,
      GROUND_Y + (GAME_HEIGHT - GROUND_Y) / 2,
      GAME_WIDTH,
      GAME_HEIGHT - GROUND_Y,
      0x000000,
      0,
    );
    this.physics.add.existing(groundCollider, true);
    this.physics.add.collider(this.player, groundCollider);
  }

  update(): void {
    if (this.ended) return;

    if (Phaser.Input.Keyboard.JustDown(this.escKey)) {
      eventBus.emit('phaser:exit', undefined);
      return;
    }

    // Movement is allowed even while a question resolves so the player
    // doesn't feel stuck; only block-hit logic is gated by `locked`.
    if (this.cursors.left?.isDown) {
      this.playerBody.setVelocityX(-PLAYER_SPEED);
      this.player.setScale(1, 1);
    } else if (this.cursors.right?.isDown) {
      this.playerBody.setVelocityX(PLAYER_SPEED);
    } else {
      this.playerBody.setVelocityX(0);
    }

    const onGround = this.playerBody.blocked.down || this.playerBody.touching.down;
    const wantsJump =
      Phaser.Input.Keyboard.JustDown(this.spaceKey) ||
      Phaser.Input.Keyboard.JustDown(this.cursors.up!);
    if (wantsJump && onGround) {
      this.playerBody.setVelocityY(-JUMP_VELOCITY);
      play('jump');
    }
  }

  private onBlockHit(block: BlockEntry): void {
    if (this.locked || block.used || !this.currentQuestion) return;
    // Only count it as a head-bonk: player must be moving up + touching block's underside.
    if (!this.playerBody.touching.up) return;

    this.locked = true;
    block.used = true;

    const wasCorrect = block.toolId === this.currentQuestion.correctToolId;
    const timeTakenMs = this.time.now - this.questionStartedAt;

    void logAttempt({
      saveSlotIndex: this.slotIndex,
      timestamp: Date.now(),
      worldId: this.level.worldId,
      levelId: this.level.id,
      toolPromptedId: this.currentQuestion.correctToolId,
      toolAnsweredId: block.toolId,
      wasCorrect,
      timeTakenMs,
    }).catch((err: unknown) => console.warn('[BlockPuzzle] logAttempt', err));

    // Bounce
    this.tweens.add({
      targets: block.rect,
      y: { from: block.homeY, to: block.homeY - 8 },
      duration: 100,
      yoyo: true,
      ease: 'Sine.Out',
    });
    this.tweens.add({
      targets: block.qmark,
      y: { from: block.homeY, to: block.homeY - 8 },
      duration: 100,
      yoyo: true,
      ease: 'Sine.Out',
    });

    if (wasCorrect) {
      this.handleCorrect(block, timeTakenMs);
    } else {
      this.handleWrong(block);
    }
  }

  private handleCorrect(block: BlockEntry, timeTakenMs: number): void {
    play('block_hit_correct');

    const runtime = getRuntime();
    runtime.streak += 1;
    runtime.bestStreak = Math.max(runtime.bestStreak, runtime.streak);
    const points = pointsForAnswer(timeTakenMs, runtime.streak);
    runtime.score += points;
    runtime.questionsAnswered += 1;
    runtime.questionsCorrect += 1;
    runtime.toolsCorrectThisRun.add(block.toolId);

    // Tool emerges
    const tool = renderTool(this, block.toolId, block.rect.x, block.rect.y);
    tool.setDepth(15);
    play('tool_emerge');
    this.tweens.add({
      targets: tool,
      y: block.rect.y - 80,
      duration: 600,
      ease: 'Quad.Out',
      onComplete: () => {
        this.tweens.add({
          targets: tool,
          alpha: 0,
          duration: 200,
          onComplete: () => tool.destroy(),
        });
      },
    });

    // Block fades to gray "used" state.
    block.rect.setFillStyle(0x888888);
    block.rect.setStrokeStyle(4, 0x444444);
    block.qmark.setColor('#444444');

    this.animateScoreTo(runtime.score);
    this.updateStreakIndicator(runtime.streak);

    this.time.delayedCall(800, () => this.advanceQuestion(false));
  }

  private handleWrong(block: BlockEntry): void {
    play('block_hit_wrong');

    const runtime = getRuntime();
    runtime.streak = 0;
    runtime.questionsAnswered += 1;
    runtime.hearts -= 1;

    // Red flash on the wrong block.
    const originalFill = 0xf4a261;
    block.rect.setFillStyle(0xe63946);
    this.time.delayedCall(300, () => {
      if (!block.used) return;
      block.rect.setFillStyle(0x888888);
      block.rect.setStrokeStyle(4, 0x444444);
      block.qmark.setColor('#444444');
    });
    // Use originalFill at the end of the flash to avoid an unused warning when
    // the block restores in advanceQuestion.
    this.registry.set('lastFlash', originalFill);

    this.cameras.main.shake(200, 0.008);
    this.removeRightmostHeart();
    this.updateStreakIndicator(0);

    this.time.delayedCall(800, () => this.advanceQuestion(false));
  }

  private removeRightmostHeart(): void {
    const heart = this.hudHearts.pop();
    if (!heart) return;
    play('heart_lost');
    this.tweens.add({
      targets: heart,
      alpha: 0,
      scale: 0.4,
      duration: 300,
      onComplete: () => heart.destroy(),
    });
  }

  private updateStreakIndicator(streak: number): void {
    if (streak >= 2) {
      this.hudStreak.setText(`x${streak} STREAK!`);
      this.hudStreak.setVisible(true);
      this.tweens.add({
        targets: this.hudStreak,
        scale: { from: 1.0, to: 1.2 },
        duration: 150,
        yoyo: true,
        ease: 'Sine.InOut',
      });
    } else {
      this.hudStreak.setVisible(false);
    }
  }

  private animateScoreTo(target: number): void {
    const from = this.displayedScore;
    const tweenObj = { v: from };
    this.tweens.add({
      targets: tweenObj,
      v: target,
      duration: 400,
      ease: 'Linear',
      onUpdate: () => {
        const v = Math.round(tweenObj.v);
        this.hudScore.setText(`SCORE ${v}`);
        const shadow = this.hudScore.getData('shadow') as Phaser.GameObjects.Text;
        shadow?.setText(`SCORE ${v}`);
      },
      onComplete: () => {
        this.displayedScore = target;
      },
    });
  }

  private advanceQuestion(initial: boolean): void {
    if (this.ended) return;
    const runtime = getRuntime();

    // End conditions.
    if (
      runtime.questionsAnswered >= this.level.questionCount ||
      runtime.hearts <= 0
    ) {
      this.endLevel();
      return;
    }

    if (!initial) {
      this.tweens.add({
        targets: this.banner,
        y: -80,
        duration: 200,
        ease: 'Cubic.In',
        onComplete: () => this.spawnNextQuestion(),
      });
    } else {
      this.spawnNextQuestion();
    }
  }

  private spawnNextQuestion(): void {
    // Reset blocks to fresh appearance.
    for (const b of this.blocks) {
      b.used = false;
      b.rect.setFillStyle(0xf4a261);
      b.rect.setStrokeStyle(4, 0x6a4023);
      b.qmark.setColor('#1a1a2e');
      b.rect.setAlpha(1);
      b.qmark.setAlpha(1);
    }

    // Generate question. Avoid the last 2 used correct tools.
    const avoid = this.recentlyUsedCorrect.slice(-2);
    const q = generateQuestion(this.level.toolPool, avoid);
    this.currentQuestion = q;
    this.recentlyUsedCorrect.push(q.correctToolId);

    // Assign options to the four block positions in a random order.
    const shuffled = [...q.options].sort(() => Math.random() - 0.5);
    for (let i = 0; i < this.blocks.length; i += 1) {
      this.blocks[i]!.toolId = shuffled[i] ?? this.level.toolPool[0]!;
    }

    this.bannerText.setText(this.currentQuestion.promptText);
    this.tweens.add({
      targets: this.banner,
      y: 0,
      duration: 300,
      ease: 'Cubic.Out',
      onComplete: () => {
        this.questionStartedAt = this.time.now;
        this.locked = false;
      },
    });
  }

  private endLevel(): void {
    if (this.ended) return;
    this.ended = true;
    this.locked = true;
    this.playerBody.setVelocity(0, 0);

    const runtime = getRuntime();
    const completed = runtime.hearts > 0;
    const stars = starsEarned(
      this.level.questionCount,
      runtime.questionsCorrect,
      completed,
    );
    const durationMs = Date.now() - runtime.levelStartedAt;

    const save = getSaveSlot(this.slotIndex as 0 | 1 | 2);
    const alreadyUnlocked = save?.toolsUnlocked ?? [];
    const toolsNewlyUnlocked = Array.from(runtime.toolsCorrectThisRun).filter(
      (id) => !alreadyUnlocked.includes(id),
    );

    const result: LevelResult = {
      levelId: this.level.id,
      saveSlotIndex: this.slotIndex,
      completed,
      score: runtime.score,
      stars,
      questionsTotal: this.level.questionCount,
      questionsCorrect: runtime.questionsCorrect,
      bestStreak: runtime.bestStreak,
      toolsNewlyUnlocked,
      durationMs,
    };

    if (runtime.sessionId != null) {
      void endSession(runtime.sessionId, [this.level.id], runtime.score).catch(
        (err: unknown) => console.warn('[BlockPuzzle] endSession failed', err),
      );
    }
    updateSaveAfterLevel(this.slotIndex as 0 | 1 | 2, result);
    setLastResult(result);

    this.scene.start('ResultsScene');
  }
}
