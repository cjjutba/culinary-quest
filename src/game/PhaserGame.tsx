import { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { buildPhaserConfig } from './config';
import { eventBus } from '@/lib/eventBus';

interface PhaserGameProps {
  onExit?: () => void;
}

/**
 * React wrapper around the Phaser instance. Game lifetime tied to component
 * mount/unmount. Communicates with React via the shared eventBus, never
 * by reaching into Phaser internals from the outside.
 */
export function PhaserGame({ onExit }: PhaserGameProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const config = buildPhaserConfig(containerRef.current);
    const game = new Phaser.Game(config);
    gameRef.current = game;

    return () => {
      game.destroy(true);
      gameRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!onExit) return;
    return eventBus.on('phaser:exit', () => onExit());
  }, [onExit]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full bg-ui-bg"
      data-testid="phaser-container"
    />
  );
}
