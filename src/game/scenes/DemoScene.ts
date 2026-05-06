import Phaser from 'phaser';
import { eventBus } from '@/lib/eventBus';
import { logAttempt } from '@/storage/analytics';
import { getSettings } from '@/storage/settings';
import {
  GAME_HEIGHT,
  GAME_WIDTH,
  PLAYER,
  SCENE_KEYS,
  TEXTURE_KEYS,
  TILE_SIZE,
} from '../constants';

/**
 * Smoke-test gameplay scene. Confirms physics, input, scene lifecycle,
 * analytics writes, and React<->Phaser eventing all work end-to-end.
 */
export class DemoScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private escKey!: Phaser.Input.Keyboard.Key;

  constructor() {
    super(SCENE_KEYS.DEMO);
  }

  create(): void {
    this.cameras.main.setBackgroundColor('#0a0a0f');

    const ground = this.physics.add.staticGroup();
    const groundY = GAME_HEIGHT - TILE_SIZE / 2;
    for (let x = TILE_SIZE / 2; x < GAME_WIDTH; x += TILE_SIZE) {
      ground.create(x, groundY, TEXTURE_KEYS.GROUND);
    }
    // A small floating platform so jumping is visibly meaningful.
    for (let x = 6 * TILE_SIZE; x < 12 * TILE_SIZE; x += TILE_SIZE) {
      ground
        .create(x + TILE_SIZE / 2, GAME_HEIGHT - 6 * TILE_SIZE, TEXTURE_KEYS.GROUND)
        .refreshBody();
    }

    this.player = this.physics.add.sprite(160, 200, TEXTURE_KEYS.CHEF);
    this.player.setCollideWorldBounds(true);
    this.player.setBounce(0);

    this.physics.add.collider(this.player, ground);

    this.cursors = this.input.keyboard!.createCursorKeys();
    this.escKey = this.input.keyboard!.addKey(
      Phaser.Input.Keyboard.KeyCodes.ESC,
    );

    // Title HUD-ish hint text.
    const hint = this.add.text(
      GAME_WIDTH / 2,
      40,
      'ARROWS MOVE  •  UP JUMPS  •  ESC EXITS',
      {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '14px',
        color: '#ffd60a',
      },
    );
    hint.setOrigin(0.5, 0);

    eventBus.emit('phaser:sceneChange', { from: 'PreloadScene', to: 'DemoScene' });
    eventBus.emit('phaser:ready', undefined);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.keyboard?.removeKey(this.escKey);
    });
  }

  update(): void {
    const onGround = this.player.body?.blocked.down || this.player.body?.touching.down;

    if (this.cursors.left?.isDown) {
      this.player.setVelocityX(-PLAYER.SPEED);
      this.player.setFlipX(true);
    } else if (this.cursors.right?.isDown) {
      this.player.setVelocityX(PLAYER.SPEED);
      this.player.setFlipX(false);
    } else {
      this.player.setVelocityX(0);
    }

    if (
      Phaser.Input.Keyboard.JustDown(this.cursors.up!) &&
      onGround
    ) {
      this.player.setVelocityY(-PLAYER.JUMP_VELOCITY);
      this.recordPlaceholderAttempt();
    }

    if (Phaser.Input.Keyboard.JustDown(this.escKey)) {
      eventBus.emit('phaser:exit', undefined);
    }
  }

  /**
   * Emits a fake attempt record so we can validate the analytics path
   * (IndexedDB writes -> export JSON) before real lessons exist.
   */
  private recordPlaceholderAttempt(): void {
    const settings = getSettings();
    const slot = settings.currentSaveSlot ?? 0;
    void logAttempt({
      saveSlotIndex: slot,
      timestamp: Date.now(),
      worldId: 'knife',
      levelId: 'knife-1',
      toolPromptedId: 'placeholder-jump',
      toolAnsweredId: 'placeholder-jump',
      wasCorrect: true,
      timeTakenMs: 0,
    }).catch((err: unknown) => {
      console.warn('[DemoScene] failed to log attempt', err);
    });
  }
}
