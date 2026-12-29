# Taxi Beifahrer

An app that shows taxi drivers which areas are likely to be most profitable, based on events, news and busy restaurant areas. It runs on web, iPhone and Android from one codebase, built with Expo and TypeScript.

This is a bare skeleton for now, frontend only, with no product features yet.

## Commands

| Command                           | What it does                                                      |
| --------------------------------- | ----------------------------------------------------------------- |
| `npm ci`                          | Install dependencies                                              |
| `npm run web`                     | Run in the browser                                                |
| `npm run ios` / `npm run android` | Run on a phone or simulator                                       |
| `npm run lint`                    | Lint with ESLint (including code smells) and check the formatting |
| `npm run format`                  | Format all code with Prettier                                     |
| `npm run format:check`            | Check the formatting and change nothing                           |
| `npm run typecheck`               | Check types                                                       |
| `npm test`                        | Run the tests                                                     |
| `npm run build`                   | Build the web version into `dist/`                                |
| `npm run test:workflow`           | Test the ticket workflow scripts                                  |

## Git hooks

`npm ci` installs the hooks through husky (the `prepare` script).

- `pre-commit` runs Prettier and ESLint on the staged files only (lint-staged).
- `commit-msg` checks the message with commitlint.

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org): `type: subject`. Allowed types: `build`, `chore`, `ci`, `docs`, `feat`, `fix`, `perf`, `refactor`, `revert`, `style`, `test`.

```
feat: add map
```

Work is planned as GitHub issues and built into pull requests by agents. See [the ticket workflow](docs/ticket-workflow.md).

How to write tests: see [the testing guide](docs/testing.md).
