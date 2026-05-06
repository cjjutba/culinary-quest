import Phaser from 'phaser';

/**
 * Draws the player chef as a stack of rectangles inside a Container so the
 * BlockPuzzleScene can attach an arcade physics body to the container itself.
 * Roughly 32 wide x 48 tall, anchored on the container origin (center).
 */
export function renderChef(
  scene: Phaser.Scene,
  x: number,
  y: number,
): Phaser.GameObjects.Container {
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();

  // Body (apron)
  g.fillStyle(0xfafafa, 1);
  g.fillRect(-12, -8, 24, 24);
  g.lineStyle(1, 0x1a1a2e, 1);
  g.strokeRect(-12, -8, 24, 24);

  // Belt
  g.fillStyle(0x1a1a2e, 1);
  g.fillRect(-12, 8, 24, 3);

  // Face (peach)
  g.fillStyle(0xf2c5a3, 1);
  g.fillRect(-8, -16, 16, 8);

  // Eyes
  g.fillStyle(0x000000, 1);
  g.fillRect(-5, -13, 2, 2);
  g.fillRect(3, -13, 2, 2);

  // Toque (chef hat)
  g.fillStyle(0xffffff, 1);
  g.fillRect(-7, -22, 14, 6);
  g.fillCircle(-7, -22, 4);
  g.fillCircle(0, -24, 5);
  g.fillCircle(7, -22, 4);
  g.lineStyle(1, 0xcccccc, 1);
  g.strokeRect(-7, -22, 14, 6);

  // Feet
  g.fillStyle(0x111111, 1);
  g.fillRect(-10, 16, 8, 6);
  g.fillRect(2, 16, 8, 6);

  c.add(g);
  c.setSize(28, 48);
  return c;
}
