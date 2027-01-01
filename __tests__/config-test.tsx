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

  test('AC8 (#43): app.json name is Next Fare; slug and scheme are unchanged', () => {
    const { expo } = json('app.json');
    expect(expo.name).toBe('Next Fare');
    for (const value of [expo.slug, expo.scheme, json('package.json').name]) {
      expect(value).toBe(expo.scheme);
    }
    expect(expo.scheme).toBe('taxi-beifahrer');
  });

  test('AC8 (#43): no user-facing text says Taxi Beifahrer', () => {
    const { expo } = json('app.json');
    const { slug, scheme, ...visible } = expo;
    expect(slug).toBeDefined();
    expect(scheme).toBeDefined();
    expect(JSON.stringify(visible)).not.toMatch(/taxi beifahrer/i);
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.(tsx?|jsx?)$/.test(entry.name)) files.push(full);
      }
    };
    for (const dir of ['app', 'screens', 'components']) {
      walk(path.join(root, dir));
    }
    expect(files.length).toBeGreaterThan(0);
    const offenders = files.filter((file) =>
      /taxi beifahrer/i.test(fs.readFileSync(file, 'utf8')),
    );
    expect(offenders).toEqual([]);
  });
});
