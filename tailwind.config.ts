import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        pixel: ['"Press Start 2P"', 'monospace'],
      },
      colors: {
        world: {
          knife: {
            primary: '#3a5a40',
            secondary: '#588157',
            accent: '#a3b18a',
          },
          measure: {
            primary: '#264653',
            secondary: '#2a9d8f',
            accent: '#e9c46a',
          },
          cookware: {
            primary: '#6a040f',
            secondary: '#9d0208',
            accent: '#dc2f02',
          },
          bake: {
            primary: '#ffafcc',
            secondary: '#cdb4db',
            accent: '#bde0fe',
          },
          gadget: {
            primary: '#22223b',
            secondary: '#4a4e69',
            accent: '#9a8c98',
          },
          master: {
            primary: '#000814',
            secondary: '#001d3d',
            accent: '#ffd60a',
          },
        },
        ui: {
          bg: '#0a0a0f',
          panel: '#1a1a2e',
          text: '#f5f5f5',
          dim: '#888888',
          accent: '#ffd60a',
          danger: '#e63946',
          success: '#52b788',
        },
      },
      animation: {
        'blink-slow': 'blink 1.2s step-end infinite',
        'pixel-pop': 'pixel-pop 200ms steps(3) forwards',
      },
      keyframes: {
        blink: {
          '0%, 50%': { opacity: '1' },
          '50.01%, 100%': { opacity: '0' },
        },
        'pixel-pop': {
          '0%': { transform: 'scale(0.8)' },
          '100%': { transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
