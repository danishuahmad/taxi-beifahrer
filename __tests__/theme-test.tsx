import config from '../tailwind.config';
import { colors, fontFamily, fontSize } from '../theme/theme';

describe('theme', () => {
  test('AC3: has all named colors and primary is #FACC15', () => {
    for (const name of [
      'primary',
      'secondary',
      'background',
      'text',
      'success',
      'error',
      'warning',
    ]) {
      expect(colors).toHaveProperty(name);
    }
    expect(colors.primary).toBe('#FACC15');
  });

  test('AC2: theme exports font families and a type scale', () => {
    expect(Object.keys(fontFamily).length).toBeGreaterThan(0);
    expect(Object.keys(fontSize)).toEqual(
      expect.arrayContaining(['heading', 'title', 'body', 'caption']),
    );
  });

  test('AC2: the Tailwind config uses the theme module', () => {
    const extend = config.theme?.extend;
    expect(extend?.colors).toEqual(colors);
    expect(extend?.fontFamily).toEqual(fontFamily);
    expect(extend?.fontSize).toEqual(fontSize);
  });
});
