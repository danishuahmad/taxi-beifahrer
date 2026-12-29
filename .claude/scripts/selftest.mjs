// Run with: npm run test:workflow
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { decide } from './guard.mjs';
import {
  buildScope, findSecrets, hasOpenQuestions, isForbiddenInCommit, isTestFile, mayChange, specPath, specProblems, splitBody, withSpec,
} from './lib.mjs';

const spec = (questions = 'None') => `## Spec

### Goal
Greet drivers.

### Behaviour
Shows a greeting.

### Error cases
None.

### Acceptance criteria
1. The greeting is visible.

### Todo
- [ ] Show the greeting (AC1)

### Out of scope
Everything else.

### Open questions
${questions}`;

const on = (branch, inActions = false) => ({ root: '/repo', inActions, currentBranch: () => branch });
const bash = (command, agent_type) => ({ tool_name: 'Bash', tool_input: { command }, agent_type });
const edit = (file_path, agent_type) => ({ tool_name: 'Edit', tool_input: { file_path }, agent_type });
const refused = (input, context = on('ticket-1')) => decide(input, context) !== null;

test('a spec is added, then replaced, and the request is kept', () => {
  const first = withSpec('Please greet.\r\n', spec());
  const second = withSpec(first, spec('- Which language?'));
  assert.equal(splitBody(second).request, 'Please greet.');
  assert.equal(second.match(/^## Spec$/gm).length, 1);
  assert.match(second, /Which language/);
  assert.equal(splitBody('No spec here').spec, null);
});

test('incomplete specs are found', () => {
  assert.deepEqual(specProblems(spec()), []);
  assert.ok(specProblems(spec().replace('1. The', 'The')).length > 0);
  assert.equal(specProblems(spec().replace('### Error cases\nNone.\n', '')).length, 1);
});

test('only "None" means no open questions', () => {
  for (const text of ['None', 'none.', '- None']) assert.equal(hasOpenQuestions(spec(text)), false, text);
  for (const text of ['- Which one?', 'None, except colour?', '']) assert.equal(hasOpenQuestions(spec(text)), true, text);
  assert.equal(hasOpenQuestions('## Spec'), true);
});

test('the checklist must match the criteria, and only ticked todos are built', () => {
  const two = spec().replace('visible.\n', 'visible.\n2. It is bold.\n');
  assert.match(specProblems(two).join(), /AC2/);
  const full = two.replace('(AC1)\n', '(AC1)\n- [x] Make it bold (AC2)\n');
  assert.deepEqual(specProblems(full), []);
  assert.match(specProblems(full.replace('(AC2)', '(AC3)')).join(), /AC3/);
  assert.match(specProblems(full.replace(' (AC2)', '')).join(), /must end with its criteria/);
  const [build, leave] = buildScope(full).split('# Not approved');
  assert.ok(build.includes('Make it bold') && build.includes('apply: AC2') && !build.includes('Show the greeting'));
  assert.ok(leave.includes('Show the greeting'));
  assert.deepEqual(specProblems(two.replace('- [ ] Show the greeting (AC1)', 'Waiting.').replace(/None$/, '1. Bold?')), []);
  assert.equal(specPath(5, 'Füge "X" hinzu!'), 'docs/specs/5-fuge-x-hinzu.md');
});

test('roles only change their own files', () => {
  assert.ok(isTestFile('__tests__/App-test.tsx') && isTestFile('src/a.test.ts') && !isTestFile('App.tsx'));
  assert.ok(mayChange('developer', 'App.tsx') && !mayChange('developer', '__tests__/App-test.tsx'));
  assert.ok(mayChange('tester', '__tests__/App-test.tsx') && !mayChange('tester', 'package.json'));
  for (const role of ['developer', 'tester', 'pr-creator', 'orchestrator']) {
    assert.equal(mayChange(role, '.github/workflows/ci.yml'), false);
    assert.equal(mayChange(role, 'CLAUDE.md'), false);
    assert.equal(mayChange(role, 'docs/specs/5-x.md'), false);
    assert.equal(mayChange(role, '../other/file.ts'), false);
  }
  assert.ok(refused(edit('/repo/App.tsx', 'code-reviewer')) && refused(edit('/repo/App.tsx'), on('ticket-1', true)));
  assert.ok(!refused(edit('/repo/App.tsx')) && !refused(edit('/repo/App.tsx', 'developer')));
});

test('nobody pushes to main, force-pushes, merges or approves', () => {
  for (const command of [
    'git push origin main', 'git push origin HEAD:main', 'git push origin HEAD:refs/heads/main', 'git push --force',
    'git push -f origin ticket-1', 'git push --force-with-lease', 'git push origin +ticket-1', 'git -C . push origin main',
    'npm test && git push origin main', 'git push --all', 'git push origin :ticket-1', 'gh pr merge 3 --squash',
    'gh api -X PUT repos/a/b/pulls/3/merge', 'gh issue edit 1 --add-label approved',
    'gh issue edit 1 --add-label "bug,approved"', 'gh issue create --label approved',
  ]) {
    assert.ok(refused(bash(command)), command);
    assert.ok(refused(bash(command, 'pr-creator')), command);
  }
  for (const command of ['git push', 'git push origin HEAD', 'git push -u origin']) {
    assert.ok(refused(bash(command), on('main')), command);
    assert.ok(!refused(bash(command)), command);
  }
  assert.ok(!refused(bash('git push -u origin ticket-1', 'pr-creator')));
});

test('only pr-creator commits, pushes and opens pull requests', () => {
  const commands = ['git commit -m x', 'git push -u origin ticket-1', 'gh pr create --title x --body-file .ticket/pr.md'];
  for (const command of commands) {
    for (const role of ['developer', 'tester', 'code-reviewer', 'spec-writer']) {
      assert.ok(refused(bash(command, role)), `${role}: ${command}`);
    }
    assert.ok(refused(bash(command), on('ticket-1', true)), command);
    assert.ok(!refused(bash(command, 'pr-creator')), command);
  }
  assert.ok(refused(bash('git checkout -- App.tsx', 'pr-creator')) && refused(bash('git restore App.tsx', 'pr-creator')));
  assert.ok(refused(bash('gh issue view 1 --comments', 'developer')) && refused(bash('printenv', 'tester')));
  assert.ok(!refused(bash('git diff HEAD', 'developer')) && !refused(bash('npm test', 'tester')));
});

test('secrets and unrelated files are found', () => {
  const fake = ['sk-ant', 'oat01', 'x'.repeat(30)].join('-');
  assert.deepEqual(findSecrets(`key ${fake}`), ['an Anthropic credential']);
  assert.deepEqual(findSecrets(`gh${'o_'}${'a'.repeat(36)}`), ['a GitHub token']);
  assert.deepEqual(findSecrets('const token = getToken();'), []);
  for (const path of ['.env', '.env.local', 'dist/a.js', 'a/key.pem', '.github/workflows/ci.yml', 'CLAUDE.md']) {
    assert.ok(isForbiddenInCommit(path), path);
  }
  for (const path of ['.env.example', 'App.tsx', 'src/environment.ts']) assert.ok(!isForbiddenInCommit(path), path);
});
