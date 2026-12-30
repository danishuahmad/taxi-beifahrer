# Make npm run lint check the whole project

From issue #16. Unticked todos were not built.

## Spec

### Goal
The maintainer gets an `npm run lint` that checks every file ESLint can lint, so local runs, CI and the ticket workflow show the same errors as the commit hook.

### Behaviour
- `npm run lint` runs ESLint over the whole project (`eslint .`) and then the Prettier check (`npm run format:check`), as it does today.
- It now covers `__tests__`, `screens`, `theme`, `tools` and root files such as `App.tsx`, as well as `src`, `app` and `components`.
- Files that `eslint.config.js` ignores (`dist/*`, `.expo/*`, `coverage/*`, `.claude/*`) stay ignored. ESLint also skips `node_modules` by default.
- Warnings are printed but don't fail the command. Only errors do.
- CI and the ticket workflow already call `npm run lint`, so they pick this up with no change to `.github/` or `.claude/`.
- The `package.json` change is to the `lint` script: replace `expo lint` with `eslint .`.

### Error cases
- An ESLint error in any linted file, including a test or a screen, makes `npm run lint` exit non-zero and the Prettier check does not run. This is the same fail-fast behaviour as `&&` today.
- A Prettier problem still fails the command.
- Existing warnings (`HomeScreen-test.tsx`, `tailwind.config.ts`, `tools/findMissingTests.ts`) are not errors and don't fail it.
- If the wider scope exposes errors that exist on main, they must be fixed in this ticket so that all checks pass. The ticket reports 0 errors on `ticket-14`.

### Acceptance criteria
1. The `lint` script in `package.json` runs `eslint .` followed by `npm run format:check`, and no longer calls `expo lint`.
2. `npm run lint` exits with code 0 on the current project and reports no ESLint errors.
3. A temporary lint error placed in a file under `__tests__` (for example a string literal repeated enough times to trigger `sonarjs/no-duplicate-string`) makes `npm run lint` exit non-zero.
4. A temporary lint error in a file under `screens` makes `npm run lint` exit non-zero.
5. A file under `.claude/` with a lint error does not make `npm run lint` fail, because it is still ignored.
6. A Prettier formatting violation still makes `npm run lint` exit non-zero.

### Todo
- [x] Change the `lint` script in `package.json` to `eslint . && npm run format:check` (AC1, AC2, AC5, AC6)
- [x] Check that errors in `__tests__` and `screens` fail the lint, and fix any real errors the wider scope exposes, leaving warnings alone (AC3, AC4)

### Out of scope
- Fixing the 3 existing warnings (`HomeScreen-test.tsx`, `tailwind.config.ts`, `tools/findMissingTests.ts`).
- Changes to `.github/`, `.claude/` or `eslint.config.js` ignore rules.
- Changes to the lint-staged or commit hook setup.
- Turning warnings into errors.

### Open questions
None
