import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface PixelButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'danger';
}

const VARIANTS: Record<NonNullable<PixelButtonProps['variant']>, string> = {
  primary:
    'bg-ui-accent text-ui-bg hover:bg-yellow-300 active:translate-y-[2px]',
  secondary:
    'bg-ui-panel text-ui-text hover:bg-[#2a2a44] active:translate-y-[2px]',
  danger:
    'bg-ui-danger text-ui-text hover:bg-red-500 active:translate-y-[2px]',
};

export function PixelButton({
  children,
  variant = 'primary',
  className = '',
  ...rest
}: PixelButtonProps) {
  return (
    <button
      {...rest}
      className={`px-5 py-3 text-xs tracking-wider border-4 border-black shadow-[4px_4px_0_0_#000] transition-transform disabled:opacity-50 disabled:cursor-not-allowed ${VARIANTS[variant]} ${className}`}
    >
      {children}
    </button>
  );
}
