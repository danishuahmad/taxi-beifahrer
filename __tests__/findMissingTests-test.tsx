import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {
  describeMissingTest,
  findMissingTests,
} from '../tools/findMissingTests';

describe('findMissingTests', () => {
  let root: string;

  const write = (file: string) => {
    const full = path.join(root, file);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, 'export {};\n');
  };

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'missing-tests-'));
  });

  afterEach(() => {
    fs.rmSync(root, { recursive: true, force: true });
  });

  test('AC4: reports a component without a test and not one with a test', () => {
    write('Tested.tsx');
    write('components/Untested.tsx');
    write('__tests__/Tested-test.tsx');

    const missing = findMissingTests(root);

    expect(missing).toHaveLength(1);
    expect(missing[0].component).toBe(path.join('components', 'Untested.tsx'));
    expect(missing[0].expectedTest).toBe(
      path.join('__tests__', 'Untested-test.tsx'),
    );
    expect(describeMissingTest(missing[0])).toContain('Untested.tsx');
    expect(describeMissingTest(missing[0])).toContain('Untested-test.tsx');
  });

  test('AC4: reports nothing when every component has a test', () => {
    write('App.tsx');
    write('__tests__/App-test.tsx');

    expect(findMissingTests(root)).toEqual([]);
  });

  test('AC4: a test file for a removed component is not an error', () => {
    write('App.tsx');
    write('__tests__/App-test.tsx');
    write('__tests__/Removed-test.tsx');

    expect(findMissingTests(root)).toEqual([]);
  });
});
