import Phaser from 'phaser';
import { getToolById } from '@/data/tools';

export type ToolRenderer = (
  scene: Phaser.Scene,
  x: number,
  y: number,
) => Phaser.GameObjects.Container;

const LABEL_STYLE: Phaser.Types.GameObjects.Text.TextStyle = {
  fontFamily: '"Press Start 2P", monospace',
  fontSize: '8px',
  color: '#ffffff',
  align: 'center',
};

function attachLabel(
  scene: Phaser.Scene,
  container: Phaser.GameObjects.Container,
  toolId: string,
): void {
  const tool = getToolById(toolId);
  const text = scene.add.text(0, 28, (tool?.name ?? toolId).toUpperCase(), LABEL_STYLE);
  text.setOrigin(0.5, 0);
  // Tiny black drop-shadow underneath so labels read on any background.
  const shadow = scene.add.text(1, 29, (tool?.name ?? toolId).toUpperCase(), {
    ...LABEL_STYLE,
    color: '#000000',
  });
  shadow.setOrigin(0.5, 0);
  container.add(shadow);
  container.add(text);
}

function chefsKnife(scene: Phaser.Scene, x: number, y: number) {
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  g.fillStyle(0xc0c0c0, 1);
  // Trapezoid blade: tip on right
  g.beginPath();
  g.moveTo(-18, -4);
  g.lineTo(10, -8);
  g.lineTo(14, 2);
  g.lineTo(-18, 4);
  g.closePath();
  g.fillPath();
  g.lineStyle(1, 0x666666, 1);
  g.strokePath();
  // Handle
  g.fillStyle(0x6b3a1f, 1);
  g.fillRect(-22, -3, 8, 6);
  g.fillStyle(0x3a1d0f, 1);
  g.fillRect(-22, 2, 8, 1);
  c.add(g);
  attachLabel(scene, c, 'chefs_knife');
  return c;
}

function paringKnife(scene: Phaser.Scene, x: number, y: number) {
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  g.fillStyle(0xc0c0c0, 1);
  g.beginPath();
  g.moveTo(-10, -2);
  g.lineTo(8, -4);
  g.lineTo(10, 2);
  g.lineTo(-10, 3);
  g.closePath();
  g.fillPath();
  g.fillStyle(0x6b3a1f, 1);
  g.fillRect(-14, -2, 6, 4);
  c.add(g);
  attachLabel(scene, c, 'paring_knife');
  return c;
}

function breadKnife(scene: Phaser.Scene, x: number, y: number) {
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  g.fillStyle(0xd0d0d0, 1);
  g.fillRect(-18, -4, 30, 6);
  // Serrated edge: short triangles along the bottom.
  g.fillStyle(0xa0a0a0, 1);
  for (let i = -18; i < 12; i += 4) {
    g.fillTriangle(i, 2, i + 2, 5, i + 4, 2);
  }
  g.fillStyle(0x6b3a1f, 1);
  g.fillRect(-22, -3, 6, 6);
  c.add(g);
  attachLabel(scene, c, 'bread_knife');
  return c;
}

function cleaver(scene: Phaser.Scene, x: number, y: number) {
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  g.fillStyle(0xb8b8b8, 1);
  g.fillRect(-10, -10, 22, 16);
  g.lineStyle(1, 0x555555, 1);
  g.strokeRect(-10, -10, 22, 16);
  // Hole for hanging
  g.fillStyle(0x000000, 1);
  g.fillCircle(-6, -6, 1.5);
  g.fillStyle(0x6b3a1f, 1);
  g.fillRect(-18, -3, 8, 6);
  c.add(g);
  attachLabel(scene, c, 'cleaver');
  return c;
}

function cuttingBoard(scene: Phaser.Scene, x: number, y: number) {
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  g.fillStyle(0x9a6634, 1);
  g.fillRect(-20, -8, 40, 16);
  g.lineStyle(1, 0x4a2d18, 1);
  g.strokeRect(-20, -8, 40, 16);
  g.lineStyle(1, 0x6b3a1f, 1);
  g.beginPath();
  g.moveTo(-18, -2);
  g.lineTo(18, -2);
  g.moveTo(-18, 4);
  g.lineTo(18, 4);
  g.strokePath();
  c.add(g);
  attachLabel(scene, c, 'cutting_board');
  return c;
}

function kitchenShears(scene: Phaser.Scene, x: number, y: number) {
  const c = scene.add.container(x, y);
  // Two crossed blades drawn as separate, rotated graphics — keeps the
  // intersection clean without juggling the global canvas transform.
  const blade1 = scene.add.graphics();
  blade1.fillStyle(0xc0c0c0, 1);
  blade1.fillRect(-14, -2, 28, 4);
  blade1.setRotation(Phaser.Math.DegToRad(20));
  const blade2 = scene.add.graphics();
  blade2.fillStyle(0xc0c0c0, 1);
  blade2.fillRect(-14, -2, 28, 4);
  blade2.setRotation(Phaser.Math.DegToRad(-20));
  const holes = scene.add.graphics();
  holes.fillStyle(0x000000, 1);
  holes.fillCircle(-12, -8, 4);
  holes.fillCircle(-12, 8, 4);
  holes.fillStyle(0x1a1a2e, 1);
  holes.fillCircle(-12, -8, 2.5);
  holes.fillCircle(-12, 8, 2.5);
  c.add(blade1);
  c.add(blade2);
  c.add(holes);
  attachLabel(scene, c, 'kitchen_shears');
  return c;
}

export const toolRenderers: Record<string, ToolRenderer> = {
  chefs_knife: chefsKnife,
  paring_knife: paringKnife,
  bread_knife: breadKnife,
  cleaver,
  cutting_board: cuttingBoard,
  kitchen_shears: kitchenShears,
};

export function renderTool(
  scene: Phaser.Scene,
  toolId: string,
  x: number,
  y: number,
): Phaser.GameObjects.Container {
  const fn = toolRenderers[toolId];
  if (!fn) {
    // Fallback: a magenta box so missing renderers are obvious.
    const c = scene.add.container(x, y);
    const g = scene.add.graphics();
    g.fillStyle(0xff00ff, 1);
    g.fillRect(-16, -16, 32, 32);
    c.add(g);
    return c;
  }
  return fn(scene, x, y);
}
