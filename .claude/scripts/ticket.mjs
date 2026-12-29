// Fixed steps of the ticket workflow, so they don't depend on an agent's judgement.
// Usage: node .claude/scripts/ticket.mjs <command> <issue number> [argument]
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

import {
  COMMENT_MARK,
  buildScope,
  findSecrets,
  hasOpenQuestions,
  isForbiddenInCommit,
  mayChange,
  specPath,
  specProblems,
  specSection,
  splitBody,
  todoItems,
  withSpec,
} from './lib.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const WORK = join(ROOT, '.ticket');
const MAX_FIX_ROUNDS = 3;
const MAX_FILE_BYTES = 1_000_000;
const LABELS = {
  'needs-spec': ['FBCA04', 'Write the spec again'],
  'needs-answers': ['D876E3', 'The spec has questions: answer them in a comment'],
  'spec-ready': ['1D76DB', 'Tick the todos you want, then add approved'],
  approved: ['0E8A16', 'Added by a person only: start the build'],
  'pr-open': ['5319E7', 'A pull request is open'],
  blocked: ['D93F0B', 'The build stopped and needs a person'],
};

class Stop extends Error {}

const run = (command, args, options = {}) =>
  execFileSync(command, args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, ...options });
const git = (...args) => run('git', args).trim();
const gh = (...args) => run('gh', args).trim();
const succeeds = (command, args) => {
  try {
    run(command, args, { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
};
const work = (name) => join(WORK, name);
const save = (name, text) => {
  mkdirSync(WORK, { recursive: true });
  writeFileSync(work(name), text);
};
const branchOf = (number) => `ticket-${number}`;

/** Reads the issue. Comments are read only by the spec stage, in answersOn. */
function readIssue(number) {
  const issue = JSON.parse(gh('issue', 'view', number, '--json', 'number,title,body,author,labels,state,url'));
  return { ...issue, labels: issue.labels.map((label) => label.name) };
}

const allowedUsers = () =>
  JSON.parse(readFileSync(join(ROOT, '.github/ticket-allowed-users.json'), 'utf8')).map((u) => u.toLowerCase());

function requireAllowedAuthor(issue) {
  if (!allowedUsers().includes(issue.author.login.toLowerCase())) {
    throw new Stop('The person who opened this issue is not on the allowed list.');
  }
}

function setLabels(issue, { add = [], remove = [] }) {
  const args = [
    ...add.filter((label) => !issue.labels.includes(label)).flatMap((label) => ['--add-label', label]),
    ...remove.filter((label) => issue.labels.includes(label)).flatMap((label) => ['--remove-label', label]),
  ];
  if (args.length > 0) gh('issue', 'edit', String(issue.number), ...args);
}

/** Comments by allowed people only. Everyone else's are ignored, and so are the workflow's own. */
function answersOn(number) {
  const comments = JSON.parse(
    gh('api', '--paginate', '--slurp', `repos/{owner}/{repo}/issues/${number}/comments?per_page=100`),
  ).flat();
  return comments
    .filter((c) => allowedUsers().includes(c.user.login.toLowerCase()) && !c.body.includes(COMMENT_MARK))
    .map((c) => `### Comment of ${c.created_at}\n\n${c.body.replace(/\r\n?/g, '\n').trim()}`);
}

function comment(number, text) {
  refuseSecrets(text, 'The comment');
  save('comment.md', `${COMMENT_MARK}\n${text.trim()}\n`);
  gh('issue', 'comment', String(number), '--body-file', work('comment.md'));
}

function refuseSecrets(text, where) {
  const found = findSecrets(text);
  if (found.length > 0) throw new Stop(`${where} seems to contain ${found.join(' and ')}. Remove it first.`);
}

/** Records every file, including new ones, without touching the real index. */
function worktreeTree() {
  mkdirSync(WORK, { recursive: true });
  const env = { ...process.env, GIT_INDEX_FILE: work('index') };
  rmSync(work('index'), { force: true });
  run('git', ['read-tree', 'HEAD'], { env });
  run('git', ['add', '--all'], { env });
  return run('git', ['write-tree'], { env }).trim();
}

const base = () => git('merge-base', 'origin/main', 'HEAD');
const changedFiles = (from, to) =>
  run('git', ['diff', '--name-only', '--no-renames', '-z', from, to]).split('\0').filter(Boolean);

const ASK_FOR_ANSWER = 'Reply in a comment with your answer or decision. The spec is then updated for you to approve again.';

function block(issue, reason, next = ASK_FOR_ANSWER) {
  const pushed = succeeds('git', ['ls-remote', '--exit-code', '--heads', 'origin', branchOf(issue.number)]);
  const note = pushed ? `\n\nThe work so far is on the branch \`${branchOf(issue.number)}\`.` : '';
  comment(issue.number, `**This ticket is blocked.**\n\n${reason.trim()}${note}\n\n${next}`);
  setLabels(issue, { add: ['blocked'], remove: ['approved', 'pr-open'] });
}

function lastPersonToApprove(number) {
  const lines = gh(
    'api', '--paginate', `repos/{owner}/{repo}/issues/${number}/events`,
    '--jq', '.[] | select(.event == "labeled" and .label.name == "approved") | .actor.login',
  );
  return lines.split('\n').filter(Boolean).pop() ?? '';
}

const commands = {
  /** Saves the ticket text for the spec stage. */
  show(number) {
    const issue = readIssue(number);
    requireAllowedAuthor(issue);
    const answers = answersOn(number);
    save(
      'ticket.md',
      `# ${issue.title}\n\n${(issue.body ?? '').replace(/\r\n?/g, '\n')}\n\n` +
        `# Comments by the person, oldest first\n\n${answers.join('\n\n') || 'None'}\n`,
    );
    console.log('Saved the ticket to .ticket/ticket.md');
  },

  'publish-spec'(number) {
    const issue = readIssue(number);
    requireAllowedAuthor(issue);
    const spec = readFileSync(work('spec.md'), 'utf8');
    const problems = specProblems(spec);
    if (problems.length > 0) throw new Stop(`The spec isn't usable yet:\n- ${problems.join('\n- ')}`);
    refuseSecrets(spec, 'The spec');
    save('body.md', withSpec(issue.body, spec));
    // Any earlier approval was for the old spec, so it goes before the text changes.
    setLabels(issue, { remove: ['approved', 'needs-spec', 'needs-answers', 'spec-ready', 'blocked'] });
    gh('issue', 'edit', number, '--body-file', work('body.md'));
    const open = hasOpenQuestions(spec);
    gh('issue', 'edit', number, '--add-label', open ? 'needs-answers' : 'spec-ready');
    comment(
      number,
      open
        ? `**I have some questions before this can be planned.** Please answer them in a comment.\n\n${specSection(spec, 'Open questions')}`
        : '**The spec is ready.** Please check it in the description, tick the todos you want built, then add the label `approved`. Todos you leave unticked are not built.\n\nTo change something, edit the description or write a comment, then add `needs-spec`.',
    );
    save('published', 'yes');
    console.log(open ? 'Spec published, with open questions.' : 'Spec published, ready for approval.');
  },

  /** Checks that the ticket may be built, then moves to its branch. */
  start(number) {
    const issue = readIssue(number);
    if (issue.state !== 'OPEN') throw new Stop('The issue is closed.');
    if (!issue.labels.includes('approved')) throw new Stop('The issue does not have the label "approved".');
    requireAllowedAuthor(issue);
    if (!allowedUsers().includes(lastPersonToApprove(number).toLowerCase())) {
      throw new Stop('The label "approved" was not added by someone on the allowed list.');
    }
    const { spec } = splitBody(issue.body);
    let reason = null;
    let next;
    if (!spec) reason = 'There is no spec in the issue description.';
    else if (specProblems(spec).length > 0) reason = `The spec is incomplete:\n- ${specProblems(spec).join('\n- ')}`;
    else if (hasOpenQuestions(spec)) {
      reason = `The spec still has open questions, so no code was written:\n\n${specSection(spec, 'Open questions')}`;
    } else if (!todoItems(spec).some((item) => item.ticked)) {
      reason = 'No todo is ticked, so there is nothing approved to build.';
      next = 'Tick the todos you want in the description, then add `approved` again.';
    }
    if (reason) {
      block(issue, reason, next);
      throw new Stop(`Blocked before any code: ${reason}`);
    }
    if (git('status', '--porcelain')) throw new Stop('There are uncommitted changes here. Commit or move them first.');

    rmSync(WORK, { recursive: true, force: true });
    const branch = branchOf(number);
    git('fetch', '--quiet', 'origin', 'main');
    const remote = succeeds('git', ['ls-remote', '--exit-code', '--heads', 'origin', branch]);
    const local = succeeds('git', ['show-ref', '--verify', '--quiet', `refs/heads/${branch}`]);
    if (remote) git('fetch', '--quiet', 'origin', `+refs/heads/${branch}:refs/remotes/origin/${branch}`);
    if (local) {
      git('switch', '--quiet', branch);
      if (remote) git('merge', '--quiet', '--ff-only', `origin/${branch}`);
    } else {
      git('switch', '--quiet', '--no-track', '-c', branch, remote ? `origin/${branch}` : 'origin/main');
    }
    // Earlier work may be behind main. Without main's changes, the checks here could pass and still fail on the pull request.
    if (!succeeds('git', ['merge', '--quiet', '--no-edit', 'origin/main'])) {
      succeeds('git', ['merge', '--abort']);
      const conflict = `The earlier work on \`${branch}\` conflicts with main.`;
      block(issue, conflict, `Merge main into \`${branch}\` and solve the conflicts, then add \`approved\` again.`);
      throw new Stop(`Blocked before any code: ${conflict}`);
    }
    // The packages were installed from main, and the branch may need others.
    if (!succeeds('git', ['diff', '--quiet', 'origin/main', 'HEAD', '--', 'package-lock.json'])) {
      run('npm', ['ci', '--no-audit', '--no-fund'], { stdio: 'ignore' });
    }
    setLabels(issue, { remove: ['blocked', 'spec-ready', 'needs-answers'] });
    save('title.txt', `${issue.title}\n`);
    save('spec.md', `${buildScope(spec)}\n${spec}\n`);
    // The feature's spec is kept next to the code and goes into the same pull request.
    const file = join(ROOT, specPath(number, issue.title));
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, `# ${issue.title}\n\nFrom issue #${number}. Unticked todos were not built.\n\n${spec}\n`);
    save('rounds', '0');
    console.log(`Ready on ${branch}${remote || local ? ', continuing earlier work' : ''}. The spec is in .ticket/spec.md`);
  },

  /** Counts one fix round. Refuses the fourth. */
  round() {
    const next = Number(readFileSync(work('rounds'), 'utf8')) + 1;
    if (next > MAX_FIX_ROUNDS) throw new Stop(`All ${MAX_FIX_ROUNDS} fix rounds are used. Block the ticket.`);
    save('rounds', String(next));
    console.log(`Fix round ${next} of ${MAX_FIX_ROUNDS}`);
  },

  snapshot() {
    save('snapshot', worktreeTree());
    console.log('Snapshot taken');
  },

  /** Fails if the agent changed files outside its role since the snapshot. */
  'check-scope'(number, role) {
    if (!['developer', 'tester'].includes(role)) throw new Stop('Name the role: developer or tester.');
    const changed = changedFiles(readFileSync(work('snapshot'), 'utf8').trim(), worktreeTree());
    const wrong = changed.filter((path) => !mayChange(role, path));
    if (wrong.length > 0) throw new Stop(`The ${role} changed files outside its role:\n- ${wrong.join('\n- ')}`);
    console.log(`Files changed by the ${role}: ${changed.join(', ') || 'none'}`);
  },

  /** Writes the full diff for the reviewer, new files included. */
  diff() {
    const from = base();
    const to = worktreeTree();
    save('diff.patch', run('git', ['diff', '--no-renames', from, to]));
    console.log(`Diff saved to .ticket/diff.patch:\n${changedFiles(from, to).join('\n')}`);
  },

  /** Runs the project's own checks and records the real results. */
  async verify() {
    const names = ['typecheck', 'lint', 'test', 'build'];
    const results = await Promise.all(
      names.map(
        (name) =>
          new Promise((done) => {
            const child = spawn('npm', ['run', name], { cwd: ROOT, env: { ...process.env, CI: '1' } });
            let output = '';
            child.stdout.on('data', (data) => (output += data));
            child.stderr.on('data', (data) => (output += data));
            child.on('error', (error) => done({ name, code: 1, output: String(error) }));
            child.on('close', (code) => done({ name, code: code ?? 1, output }));
          }),
      ),
    );
    const report = results
      .map(({ name, code, output }) => {
        const tail = output.trim().split('\n').slice(code === 0 ? -8 : -80).join('\n');
        return `### npm run ${name}: ${code === 0 ? 'passed' : `FAILED (exit code ${code})`}\n\n~~~\n${tail}\n~~~\n`;
      })
      .join('\n');
    save('verify.md', report);
    save('verified-tree', results.every((r) => r.code === 0) ? worktreeTree() : '');
    console.log(report);
    if (results.some((r) => r.code !== 0)) throw new Stop('Some checks failed.');
  },

  /** Looks for secrets and files that don't belong in a commit. */
  precheck() {
    const from = base();
    const to = worktreeTree();
    const problems = [];
    for (const path of changedFiles(from, to)) {
      if (isForbiddenInCommit(path)) problems.push(`${path} must not be part of a ticket.`);
      const file = join(ROOT, path);
      if (existsSync(file) && statSync(file).size > MAX_FILE_BYTES) problems.push(`${path} is larger than 1 MB.`);
      const added = run('git', ['diff', '--no-renames', '--unified=0', from, to, '--', path])
        .split('\n')
        .filter((line) => line.startsWith('+') && !line.startsWith('+++'))
        .join('\n');
      for (const kind of findSecrets(added)) problems.push(`${path} seems to contain ${kind}.`);
    }
    if (problems.length > 0) throw new Stop(`Do not commit yet:\n- ${problems.join('\n- ')}`);
    console.log(`Safe to commit:\n${changedFiles(from, to).join('\n') || '(no changes)'}`);
  },

  /** Confirms the pull request is really there, then updates the labels. */
  done(number) {
    const branch = branchOf(number);
    if (git('status', '--porcelain')) throw new Stop('Some changes are not committed.');
    const verified = existsSync(work('verified-tree')) && readFileSync(work('verified-tree'), 'utf8').trim();
    if (!verified || verified !== git('rev-parse', 'HEAD^{tree}')) {
      throw new Stop('The committed code is not the code that passed the checks. Run verify again.');
    }
    const [pr] = JSON.parse(
      gh('pr', 'list', '--head', branch, '--base', 'main', '--state', 'open', '--json', 'number,url,body,headRefOid'),
    );
    if (!pr) throw new Stop('There is no open pull request for this branch.');
    if (!new RegExp(`\\bCloses #${number}\\b`).test(pr.body)) throw new Stop(`The pull request must say "Closes #${number}".`);
    if (pr.headRefOid !== git('rev-parse', 'HEAD')) throw new Stop('The pull request does not have the latest commit.');
    refuseSecrets(pr.body, 'The pull request text');
    const reviewer = lastPersonToApprove(number);
    // GitHub refuses a review request to the author, as when the build is run by hand. The comment still asks.
    const asked = succeeds('gh', [
      'api', '--method', 'POST', `repos/{owner}/{repo}/pulls/${pr.number}/requested_reviewers`, '-f', `reviewers[]=${reviewer}`,
    ]);
    comment(number, `@${reviewer} the pull request is ready for your review: ${pr.url}`);
    setLabels(readIssue(number), { add: ['pr-open'], remove: ['approved', 'blocked'] });
    if (!asked) console.log('GitHub did not accept the review request, so only the comment asks for it.');
    console.log(`Done: ${pr.url}`);
  },

  /** Comments with the reason from .ticket/reason.md and marks the ticket as blocked. */
  block(number) {
    const reason = existsSync(work('reason.md')) ? readFileSync(work('reason.md'), 'utf8').trim() : '';
    if (!reason) throw new Stop('Write what is wrong to .ticket/reason.md first.');
    block(readIssue(number), reason);
    console.log('The ticket is marked as blocked.');
  },

  /** Used by GitHub Actions: did the stage end where it should have? */
  outcome(number, stage) {
    const { labels } = readIssue(number);
    const ok =
      stage === 'spec'
        ? existsSync(work('published')) && (labels.includes('spec-ready') || labels.includes('needs-answers'))
        : !labels.includes('approved') && (labels.includes('pr-open') || labels.includes('blocked'));
    if (!ok) throw new Stop(`The ${stage} stage did not finish. Labels now: ${labels.join(', ') || 'none'}`);
    console.log(`The ${stage} stage finished.`);
  },

  /** For a person to run once: creates the labels. */
  'setup-labels'() {
    for (const [name, [color, description]] of Object.entries(LABELS)) {
      gh('label', 'create', name, '--color', color, '--description', description, '--force');
      console.log(`Label ready: ${name}`);
    }
  },
};

const NO_NUMBER = ['setup-labels'];
const [name, number, extra] = process.argv.slice(2);
try {
  if (!Object.hasOwn(commands, name ?? '')) throw new Stop(`Commands: ${Object.keys(commands).join(', ')}`);
  if (!NO_NUMBER.includes(name) && !/^[1-9]\d*$/.test(number ?? '')) throw new Stop('Give the issue number.');
  await commands[name](number, extra);
} catch (error) {
  console.error(error instanceof Stop ? error.message : `Unexpected error: ${error.stderr || error.message}`);
  process.exit(1);
}
