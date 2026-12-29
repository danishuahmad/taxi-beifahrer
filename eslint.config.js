const { defineConfig, globalIgnores } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const sonarjs = require('eslint-plugin-sonarjs');
const prettier = require('eslint-config-prettier/flat');

// Every sonarjs recommended rule is a warning, so small smells never fail lint.
const smallSmells = Object.fromEntries(
  Object.keys(sonarjs.configs.recommended.rules).map((rule) => [rule, 'warn']),
);

module.exports = defineConfig([
  globalIgnores(['dist/*', '.expo/*', 'coverage/*', '.claude/*']),
  expoConfig,
  sonarjs.configs.recommended,
  {
    rules: {
      ...smallSmells,
      // Serious smells fail the lint.
      'sonarjs/cognitive-complexity': ['error', 15],
      'sonarjs/no-identical-functions': 'error',
      'sonarjs/no-duplicated-branches': 'error',
      'sonarjs/no-all-duplicated-branches': 'error',
      'sonarjs/no-duplicate-string': 'error',
      'sonarjs/no-unused-vars': 'error',
      'sonarjs/unused-import': 'error',
      'sonarjs/no-dead-store': 'error',
      'sonarjs/no-unused-collection': 'error',
      // Noise for this project: jest globals, CommonJS config files, Prettier style.
      'sonarjs/file-header': 'off',
      'sonarjs/no-empty-test-file': 'off',
      'sonarjs/no-reference-error': 'off',
      'sonarjs/no-require-or-define': 'off',
      'sonarjs/arrow-function-convention': 'off',
    },
  },
  // Must stay last: switches off ESLint rules that clash with Prettier.
  prettier,
]);
