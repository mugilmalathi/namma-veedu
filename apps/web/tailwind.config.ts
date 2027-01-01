import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FBF6EC',
        cream: '#FFFDF7',
        charcoal: '#26221F',
        muted: '#7A7168',
        indigo: { DEFAULT: '#3730A3', deep: '#2A2470', soft: '#E9E7F5' },
        sage: '#DCEBD2',
        peach: '#FBE3D3',
        lavender: '#E6E1F7',
        powder: '#DCEBF7',
      },
      fontFamily: {
        sans: ['Nunito', 'ui-rounded', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 10px 28px rgba(84, 62, 32, 0.12)',
        glow: '0 12px 28px rgba(55, 48, 163, 0.30)',
      },
      borderRadius: { bento: '22px' },
    },
  },
  plugins: [],
};
export default config;
