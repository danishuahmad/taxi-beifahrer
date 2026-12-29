# taxi-beifahrer.

## Static analysis & commit conventions

Tooling is managed with [pre-commit](https://pre-commit.com):

```sh
pip install pre-commit
pre-commit install          # installs pre-commit and commit-msg hooks
pre-commit run --all-files  # run all checks manually
```

- **Formatting / hygiene:** whitespace, EOF, line endings, YAML/JSON validity, `.editorconfig`.
- **Code smells / security:** gitleaks (secrets), detect-private-key, actionlint (workflows).
- **Commit messages:** [Conventional Commits](https://www.conventionalcommits.org), e.g. `feat: add ride request`.

Language-specific formatters/linters (e.g. Prettier/ESLint, `mix format`/Credo) should be added to
`.pre-commit-config.yaml` once the stack is chosen.
