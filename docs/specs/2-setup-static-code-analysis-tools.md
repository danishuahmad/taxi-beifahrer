# Setup Static Code Analysis Tools

From issue #2. Unticked todos were not built.

## Spec

### Goal
Developers and agents get the same automatic checks for code style, code smells and commit messages. The code then stays consistent, and problems show up before review.

### Behaviour
- `npm run format` formats all code with Prettier. `npm run format:check` checks the formatting and changes nothing.
- `npm run lint` keeps running ESLint with Expo's rules. It also reports code smells through `eslint-plugin-sonarjs`, which runs locally and needs no account.
- Serious smells fail `npm run lint`. These are overly complex functions (cognitive complexity), duplicated logic (identical functions, duplicated branches, repeated string literals) and unused or dead code. Smaller smells only show as warnings and don't fail it. The config lists which rules are errors and which are warnings.
- ESLint and Prettier must not fight over style, so ESLint formatting rules are switched off (`eslint-config-prettier`).
- Commit messages must follow Conventional Commits, for example `feat: add map`. A commit hook checks this with commitlint, which needs no prompt, so agents can commit too.
- On every commit, a pre-commit hook runs Prettier and ESLint on the staged files only (lint-staged). CI also runs the full format check once #5 is merged. The format check is part of `npm run lint`, or of another script that CI already runs, so no change to `.github/` is needed.
- Hooks are installed automatically by `npm ci` (husky `prepare` script). Only npm tools are used, with no Python.
- The README lists the commands and shows an example of a good commit message.

### Error cases
- Badly formatted code: `format:check` fails and names the files. The pre-commit hook refuses the commit.
- A serious code smell: lint fails and names the file, line and rule. The pre-commit hook refuses the commit.
- A small smell: lint shows a warning with file, line and rule, and still passes.
- A commit message in the wrong format: the commit is refused. The output shows the expected format, such as `type: subject`, with the allowed types.
- Hooks missing, for example when someone uses `--no-verify`: CI is the safety net, because it runs the same full checks.

### Acceptance criteria
1. `npm run format` formats the code, and `npm run format:check` passes afterwards.
2. `npm run format:check` fails on a badly formatted file and names that file.
3. `npm run lint` fails on a deliberately overly complex function and names the file, line and rule.
4. `npm run lint` shows a small-smell rule as a warning and exits with success when that is the only finding.
5. commitlint accepts `feat: add map` and rejects `added stuff`, and the rejection explains the expected format.
6. The commit-msg hook runs commitlint, and the pre-commit hook runs Prettier and ESLint on staged files only.
7. The existing code passes `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm test` and `npm run build`.
8. The README describes the format, lint and hook commands and the commit message format with a good example.

### Todo
- [x] Add Prettier with a config and ignore file, plus the `format` and `format:check` scripts, and format the existing code (AC1, AC2)
- [x] Add `eslint-plugin-sonarjs` and `eslint-config-prettier` to the ESLint config, with serious smells as errors and small ones as warnings. Make the existing code pass, and add the format check to the lint flow (AC3, AC4, AC7)
- [x] Add commitlint with the Conventional Commits config and a test of accepted and rejected messages (AC5)
- [x] Add husky and lint-staged hooks, a pre-commit hook for staged files and a commit-msg hook for commitlint, installed through the `prepare` script (AC6)
- [x] Update the README with the commands, the hooks and a commit message example (AC8)

### Out of scope
- Setting up the testing library, which is #3.
- SonarQube Cloud or any other outside service. The answer was "(a) for now", so it can be a later ticket.
- A guided commit prompt.
- The branch `claude/issue-2-20261229-1258` and any Python tooling.
- Changes to `.github/`, `.claude/` and CLAUDE.md, because ticket agents can't edit them. If CI needs a separate step for the format check, a person has to add it. Checks inside `npm run lint` run in CI anyway.

### Open questions
None
