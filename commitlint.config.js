module.exports = {
  extends: ['@commitlint/config-conventional'],
  // commitlint prints helpUrl after a failure, so it carries the format hint.
  helpUrl:
    'Expected format: type: subject, for example "feat: add map". Types: build, chore, ci, docs, feat, fix, perf, refactor, revert, style, test.',
};
