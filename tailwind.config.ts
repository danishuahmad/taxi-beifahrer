import type { Config } from 'tailwindcss';

import { colors, fontFamily, fontSize } from './theme/theme';

// eslint-disable-next-line @typescript-eslint/no-require-imports -- NativeWind ships its preset as CommonJS
const nativewindPreset = require('nativewind/preset');

const config: Config = {
  // NativeWind crashes on web without this. No dark mode is added.
  darkMode: 'class',
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './screens/**/*.{ts,tsx}',
  ],
  presets: [nativewindPreset],
  theme: {
    extend: {
      colors,
      fontFamily,
      fontSize,
    },
  },
  plugins: [],
};

export default config;
