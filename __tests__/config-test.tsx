import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(__dirname, '..');
const json = (file: string) =>
  JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));

describe('router configuration', () => {
  test('AC1: package.json lists expo-router and peers, main is the router entry', () => {
    const pkg = json('package.json');
    expect(pkg.main).toBe('expo-router/entry');
    for (const dep of [
      'expo-router',
      'react-native-screens',
      'react-native-safe-area-context',
      'expo-linking',
      'expo-constants',
    ]) {
      expect(pkg.dependencies).toHaveProperty(dep);
    }
  });

  test('AC2: app.json has scheme, plugin, metro bundler and single output', () => {
    const { expo } = json('app.json');
    expect(expo.scheme).toBe('taxi-beifahrer');
    expect(expo.plugins).toContain('expo-router');
    expect(expo.web.bundler).toBe('metro');
    expect(expo.web.output).toBe('single');
  });
});
