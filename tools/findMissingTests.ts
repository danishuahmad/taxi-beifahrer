/// <reference types="node" />
import { existsSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';

export type MissingTest = {
  /** Component file, relative to the root, e.g. `App.tsx`. */
  component: string;
  /** Test file it needs, relative to the root, e.g. `__tests__/App-test.tsx`. */
  expectedTest: string;
};

const SKIPPED_DIRS = new Set([
  '__tests__',
  'node_modules',
  'dist',
  'web-build',
  'android',
  'ios',
]);

function listComponents(root: string, dir: string): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(join(root, dir), { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!entry.name.startsWith('.') && !SKIPPED_DIRS.has(entry.name)) {
        found.push(...listComponents(root, join(dir, entry.name)));
      }
    } else if (entry.name.endsWith('.tsx')) {
      found.push(join(dir, entry.name));
    }
  }
  return found;
}

/** Lists `.tsx` components outside `__tests__/` that have no `__tests__/<Name>-test.tsx`. */
export function findMissingTests(root: string): MissingTest[] {
  return listComponents(root, '')
    .map((component) => ({
      component,
      expectedTest: join(
        '__tests__',
        `${basename(component, '.tsx')}-test.tsx`,
      ),
    }))
    .filter(({ expectedTest }) => !existsSync(join(root, expectedTest)));
}

export function describeMissingTest({
  component,
  expectedTest,
}: MissingTest): string {
  return `${component} has no test file. Add ${expectedTest}.`;
}
