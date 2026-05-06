import type { ReactNode } from 'react';

interface PixelBorderProps {
  children: ReactNode;
  className?: string;
  tone?: 'panel' | 'accent' | 'danger' | 'success';
}

const TONE_CLASSES: Record<NonNullable<PixelBorderProps['tone']>, string> = {
  panel:
    'bg-ui-panel ring-4 ring-[#0a0a0f] shadow-[6px_6px_0_0_#000,inset_0_0_0_2px_#3d3d5c]',
  accent:
    'bg-ui-panel ring-4 ring-ui-accent shadow-[6px_6px_0_0_#000,inset_0_0_0_2px_#ffd60a]',
  danger:
    'bg-ui-panel ring-4 ring-ui-danger shadow-[6px_6px_0_0_#000,inset_0_0_0_2px_#e63946]',
  success:
    'bg-ui-panel ring-4 ring-ui-success shadow-[6px_6px_0_0_#000,inset_0_0_0_2px_#52b788]',
};

/**
 * Chunky, NES-style bordered panel. Uses Tailwind ring + box-shadow stacks
 * to fake the inset/outset bevel without bringing in extra CSS.
 */
export function PixelBorder({
  children,
  className = '',
  tone = 'panel',
}: PixelBorderProps) {
  return (
    <div className={`p-6 ${TONE_CLASSES[tone]} ${className}`}>{children}</div>
  );
}
