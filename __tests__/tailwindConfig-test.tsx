import fs from 'node:fs';
import path from 'node:path';

import config from '../tailwind.config';
import { colors, fontFamily, fontSize } from '../theme/theme';

const source = fs.readFileSync(
  path.resolve(__dirname, '..', 'tailwind.config.ts'),
  'utf8',
);

describe('tailwind config dark mode', () => {
  test("AC1: darkMode is 'class'", () => {
    expect(config.darkMode).toBe('class');
  });

  test("AC2: fails when darkMode is missing or 'media'", () => {
    expect(config.darkMode).toBeDefined();
    expect(config.darkMode).not.toBe('media');
    // Array form like ['media'] would also be media mode.
    expect(
      Array.isArray(config.darkMode) ? config.darkMode[0] : config.darkMode,
    ).toBe('class');
  });

  test('AC3: a comment near darkMode says NativeWind crashes on web without it', () => {
    const lines = source.split('\n');
    const i = lines.findIndex((l) => /darkMode\s*:/.test(l));
    expect(i).toBeGreaterThan(0);
    const nearby = [lines[i - 1], lines[i]].join('\n');
    expect(nearby).toMatch(/\/\/.*NativeWind.*crash.*web/i);
  });

  test('AC4: theme colors, fontFamily and fontSize match theme/theme', () => {
    const extend = config.theme?.extend;
    expect(extend?.colors).toEqual(colors);
    expect(extend?.fontFamily).toEqual(fontFamily);
    expect(extend?.fontSize).toEqual(fontSize);
  });

  test('AC4: content and presets are still set', () => {
    expect(config.content).toEqual([
      './app/**/*.{ts,tsx}',
      './components/**/*.{ts,tsx}',
      './screens/**/*.{ts,tsx}',
    ]);
    expect(config.presets).toHaveLength(1);
  });
});
