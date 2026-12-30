import fs from 'node:fs';
import path from 'node:path';

import { screen } from '@testing-library/react-native';
import { useFonts } from 'expo-font';
import { renderRouter } from 'expo-router/testing-library';

import RootLayout from '../app/_layout';
import Index from '../app/index';

jest.mock('../global.css', () => ({}));
jest.mock('expo-font', () => ({ useFonts: jest.fn() }));
const mockUseFonts = jest.mocked(useFonts);

const root = path.resolve(__dirname, '..');
const HEADING = 'Find the most profitable areas for your next fare';
const routes = { _layout: RootLayout, index: Index };

function listSources(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return listSources(full);
    return /\.(tsx?|js)$/.test(entry.name) ? [full] : [];
  });
}

describe('app/_layout.tsx', () => {
  test('AC4: while fonts are loading, shows Loading and no route content', async () => {
    mockUseFonts.mockReturnValue([false, null]);
    await renderRouter(routes, { initialUrl: '/' });
    expect(screen.getByLabelText('Loading')).toBeTruthy();
    expect(screen.queryByText(HEADING)).toBeNull();
    expect(screen.queryByPlaceholderText('Search a city or area')).toBeNull();
  });

  test('AC4: once fonts are loaded, the route shows and Loading is gone', async () => {
    mockUseFonts.mockReturnValue([true, null]);
    await renderRouter(routes, { initialUrl: '/' });
    expect(screen.getByText(HEADING)).toBeTruthy();
    expect(screen.queryByLabelText('Loading')).toBeNull();
  });

  test('AC7: _layout.tsx imports global.css', () => {
    const source = fs.readFileSync(path.join(root, 'app/_layout.tsx'), 'utf8');
    expect(source).toMatch(/import\s+['"]\.\.\/global\.css['"]/);
  });

  test('AC7: App.tsx and index.ts are gone and nothing imports them', () => {
    expect(fs.existsSync(path.join(root, 'App.tsx'))).toBe(false);
    expect(fs.existsSync(path.join(root, 'index.ts'))).toBe(false);
    const dirs = ['app', 'components', 'screens', 'theme', 'tools'];
    for (const dir of dirs) {
      for (const file of listSources(path.join(root, dir))) {
        const text = fs.readFileSync(file, 'utf8');
        expect(text).not.toMatch(/from\s+['"](\.\.?\/)+App['"]/);
        expect(text).not.toMatch(/from\s+['"](\.\.?\/)+index['"]/);
        expect(text).not.toMatch(/['"]\.\.?\/(\.\.\/)*index\.ts['"]/);
      }
    }
  });
});
