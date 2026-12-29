import path from 'node:path';

import {
  describeMissingTest,
  findMissingTests,
} from '../tools/findMissingTests';

describe('every component has a test file', () => {
  test('AC3: no component is missing its __tests__/<Name>-test.tsx', () => {
    const missing = findMissingTests(path.resolve(__dirname, '..'));

    expect(missing.map(describeMissingTest)).toEqual([]);
  });
});
