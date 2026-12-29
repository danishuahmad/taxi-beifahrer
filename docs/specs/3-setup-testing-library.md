# Setup Testing Library

From issue #3. Unticked todos were not built.

## Spec

### Goal
Everyone who works on the app, agents included, tests components in the same way, with few tests that each prove something useful. `npm test` also fails when a component has no test file.

### Behaviour
- Tests run with `npm test`. Jest with Expo's preset and React Native Testing Library are already in the skeleton (#4). This ticket builds on them and doesn't replace them.
- Every component has its own test file in `__tests__/`, named `<Name>-test.tsx`. A component is a `.tsx` file outside `__tests__/`, which today means `App.tsx`. Files in `components/` or `src/` count too once they exist.
- A check that runs as part of `npm test` fails when a component has no matching test file. The failure names the component and the missing file.
- A short guide, `docs/testing.md`, says what a sensible test is:
  - It checks what a person sees or can do, not how the code works inside.
  - It covers the main use, and the error, empty and loading states where the component has them.
  - It fails when the behaviour breaks.
  - It doesn't test the styling, the library itself, or the same thing twice. No snapshot tests.
  - The guide has one good and one bad example.
  - The guide says that every component needs a test file and that `npm test` enforces it.
- The README links to the guide.
- Only component tests for now. There are no browser tests that click through the whole app, such as Playwright, and no coverage percentage.

### Error cases
- A test fails: `npm test` fails and names the test.
- A component has no test file: `npm test` fails and names the component and the expected test file.
- A test file exists for a component that was removed: not an error, because the check only looks for components without tests.

### Acceptance criteria
1. `npm test` runs all component tests and passes on the existing code.
2. The existing start screen (`App.tsx`) is tested according to the guide. The test checks that the app name is visible and doesn't use snapshots or style checks.
3. A test in `__tests__/` fails when a `.tsx` component outside `__tests__/` has no `__tests__/<Name>-test.tsx`, and its message names the component. It passes on the current code.
4. The missing-test check itself is tested against a fixture. A component with no test is reported, and a component with a test is not.
5. `docs/testing.md` contains the rules above, one good and one bad example, and the rule that every component needs a test file.
6. `README.md` links to `docs/testing.md`.

### Todo
- [x] Review the start screen test against the guide's rules and adjust it if needed (AC1, AC2)
- [x] Add the check that fails `npm test` when a component has no test file, with its own test using a fixture (AC3, AC4)
- [x] Write `docs/testing.md` with the rules, one good and one bad example, and the test file rule (AC5)
- [x] Link the guide from the README (AC6)

### Out of scope
- Formatting, code smells and commit messages, which are #2.
- Tests for features that don't exist yet. Each feature's ticket brings its own.
- Browser end-to-end tests, such as Playwright.
- A minimum coverage percentage.
- Changes to `.github/`, `.claude/` and `CLAUDE.md`, because ticket agents can't edit them. A person has to make these changes if they are wanted, for example adding the testing rules to CLAUDE.md. CI already runs `npm test` once #5 is merged.
- The comment "why the spec runs are not working". It is a question about the workflow, not part of this work, and it needs a person to look at the workflow runs.

### Open questions
None
