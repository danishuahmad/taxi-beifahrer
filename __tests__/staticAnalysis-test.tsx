import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = path.resolve(__dirname, '..');
const read = (file: string) => fs.readFileSync(path.join(root, file), 'utf8');
const GOOD_MESSAGE = 'feat: add map';
const PACKAGE_JSON = 'package.json';
const SLOW_TOOL_TIMEOUT = 60_000;

// Runs a local tool through node, so no command is looked up on the PATH.
function run(script: string, args: string[], input?: string) {
  const result = spawnSync(
    process.execPath,
    [path.join(root, script), ...args],
    { input, cwd: root, encoding: 'utf8' },
  );
  return { status: result.status, output: result.stdout + result.stderr };
}

const prettier = (args: string[]) =>
  run('node_modules/prettier/bin/prettier.cjs', args);
const eslint = (args: string[]) =>
  run('node_modules/eslint/bin/eslint.js', args);
const commitlint = (message: string) =>
  run('node_modules/@commitlint/cli/cli.js', [], message);

describe('AC2: format check on a badly formatted file', () => {
  let dir: string;

  beforeAll(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'format-check-'));
  });
  afterAll(() => {
    fs.rmSync(dir, { recursive: true, force: true });
  });

  test(
    'AC2: prettier --check fails and names the badly formatted file',
    () => {
      const bad = path.join(dir, 'badlyFormatted.ts');
      fs.writeFileSync(bad, 'const   a  =   {b:1,\n c:2}\n');

      const result = prettier([
        '--config',
        path.join(root, '.prettierrc.json'),
        '--check',
        bad,
      ]);

      expect(result.status).not.toBe(0);
      expect(result.output).toContain('badlyFormatted.ts');
    },
    SLOW_TOOL_TIMEOUT,
  );

  test(
    'AC2: prettier --check passes on a well formatted file',
    () => {
      const good = path.join(dir, 'wellFormatted.ts');
      fs.writeFileSync(good, 'const a = 1;\n');

      const result = prettier([
        '--config',
        path.join(root, '.prettierrc.json'),
        '--check',
        good,
      ]);

      expect(result.status).toBe(0);
    },
    SLOW_TOOL_TIMEOUT,
  );
});

describe('AC3/AC4: lint severity', () => {
  // ESLint ignores files outside the project, so these live in a temporary
  // folder inside it, removed afterwards.
  let dir: string;

  beforeAll(() => {
    dir = fs.mkdtempSync(path.join(root, 'tmp-lint-'));
  });
  afterAll(() => {
    fs.rmSync(dir, { recursive: true, force: true });
  });

  const lint = (file: string, code: string) => {
    const full = path.join(dir, file);
    fs.writeFileSync(full, code);
    return eslint(['--config', path.join(root, 'eslint.config.js'), full]);
  };

  test(
    'AC3: an overly complex function fails lint with file, line and rule',
    () => {
      const result = lint(
        'complex.ts',
        `export function complex(a: number, b: number) {
  if (a > 0) {
    if (b > 0) {
      if (a > b) {
        if (a > 2 * b) {
          if (a > 3 * b) {
            if (a > 4 * b) {
              return 1;
            }
          }
        }
      }
    }
  }
  return 0;
}
`,
      );

      expect(result.status).toBe(1);
      expect(result.output).toContain('complex.ts');
      expect(result.output).toContain('\n  1:');
      expect(result.output).toContain(' error ');
      expect(result.output).toContain('sonarjs/cognitive-complexity');
    },
    SLOW_TOOL_TIMEOUT,
  );

  test(
    'AC4: a small smell is only a warning and lint still passes',
    () => {
      const result = lint(
        'smell.ts',
        `export function smell(a: number) {
  if (a > 1) {
    return 'big';
  } else if (a > 0) {
    return 'small';
  }
  return 'none';
}
`,
      );

      expect(result.output).toContain('smell.ts');
      expect(result.output).toContain('sonarjs/elseif-without-else');
      expect(result.output).toContain('\n  4:');
      expect(result.output).toContain(' warning ');
      expect(result.output).not.toMatch(/\berror\b/);
      expect(result.status).toBe(0);
    },
    SLOW_TOOL_TIMEOUT,
  );
});

describe('AC5: commitlint', () => {
  jest.setTimeout(SLOW_TOOL_TIMEOUT);

  test('AC5: accepts "feat: add map"', () => {
    const result = commitlint(GOOD_MESSAGE);

    expect(result.status).toBe(0);
  });

  test('AC5: rejects "added stuff" and explains the format', () => {
    const result = commitlint('added stuff');
    const { output } = result;

    expect(result.status).not.toBe(0);
    expect(output).toContain('type: subject');
    expect(output).toContain(GOOD_MESSAGE);
    expect(output).toContain('fix');
  });
});

describe('AC6: hooks', () => {
  test('AC6: commit-msg hook runs commitlint on the message file', () => {
    expect(read('.husky/commit-msg')).toMatch(/commitlint\s+--edit\s+"\$1"/);
  });

  test('AC6: pre-commit hook runs lint-staged, which only sees staged files', () => {
    expect(read('.husky/pre-commit')).toMatch(/lint-staged/);
  });

  test('AC6: lint-staged runs Prettier and ESLint on code files', () => {
    const { 'lint-staged': config } = JSON.parse(read(PACKAGE_JSON));
    const code = config['*.{js,jsx,ts,tsx,mjs,cjs}'];

    expect(code).toEqual(
      expect.arrayContaining([
        expect.stringMatching(/^prettier/),
        expect.stringMatching(/^eslint/),
      ]),
    );
  });

  test('AC6: hooks are installed by the prepare script', () => {
    expect(JSON.parse(read(PACKAGE_JSON)).scripts.prepare).toBe('husky');
  });
});

describe('AC1/AC2/AC7: scripts', () => {
  const { scripts } = JSON.parse(read(PACKAGE_JSON));

  test('AC1: format writes and format:check only checks', () => {
    expect(scripts.format).toMatch(/prettier .*--write/);
    expect(scripts['format:check']).toMatch(/prettier .*--check/);
  });

  test('AC7: lint includes the format check', () => {
    expect(scripts.lint).toContain('format:check');
  });
});

describe('AC8: README', () => {
  const readme = read('README.md');

  test.each([
    'npm run lint',
    'npm run format',
    'npm run format:check',
    'pre-commit',
    'commit-msg',
    GOOD_MESSAGE,
  ])('AC8: mentions %s', (text) => {
    expect(readme).toContain(text);
  });
});
