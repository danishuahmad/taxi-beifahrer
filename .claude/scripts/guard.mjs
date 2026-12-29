// PreToolUse hook: enforces who may edit, commit and push. See CLAUDE.md.
// It narrows what an agent can do. The scope check in ticket.mjs catches file
// changes made through the shell, and branch protection on GitHub backs up both.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';

import { mayChange } from './lib.mjs';

const TICKET_AGENTS = ['spec-writer', 'developer', 'tester', 'code-reviewer', 'pr-creator'];
const READ_ONLY_GIT = ['status', 'diff', 'log', 'show', 'ls-files', 'blame', 'rev-parse', 'merge-base', 'fetch'];
const PR_CREATOR_GIT = [...READ_ONLY_GIT, 'add', 'commit', 'push', 'restore'];

/** Splits on shell separators, so each command in a chain is checked. */
const commandsIn = (text) => text.split(/&&|\|\||[;|&\n]|\$\(|`/).map((part) => part.trim());

function gitCall(command) {
  const match = /(?:^|[\s"'(/])git((?:\s+(?:-[cC]\s+\S+|-\S+))*)\s+([a-z][a-z-]*)(.*)$/s.exec(command);
  return match && { options: match[1], sub: match[2], args: match[3] };
}

function checkForEveryone(command, currentBranch) {
  const git = gitCall(command);
  if (git?.sub === 'push') {
    const words = git.args.trim().split(/\s+/).filter(Boolean);
    if (words.some((w) => /^(--force.*|--mirror|--all|--delete|-[a-zA-Z]*[fd][a-zA-Z]*|\+.*|:.+)$/.test(w))) {
      return 'Force-pushing, deleting branches and pushing every branch are not allowed.';
    }
    const refs = words.filter((w) => !w.startsWith('-')).slice(1);
    const targets = refs.map((ref) => ref.split(':').pop().replace(/^refs\/heads\//, ''));
    const toCurrent = refs.length === 0 || targets.includes('HEAD');
    if (targets.some((t) => t === 'main' || t === 'master')) return 'Nobody pushes to main.';
    if (toCurrent && ['main', 'master'].includes(currentBranch())) return 'Nobody pushes to main.';
  }
  if (/\bgh\s+pr\s+merge\b/.test(command) || /\bgh\s+api\b.*\/merges?\b/s.test(command)) {
    return 'Merging is up to a person.';
  }
  if (
    /\bgh\b.*--(add-)?label[= ]\s*["']?[^\s]*\bapproved\b/s.test(command) ||
    /\bgh\s+api\b.*\/labels\b.*approved/s.test(command)
  ) {
    return 'Only a person adds the label "approved".';
  }
  return null;
}

function checkForAgent(role, command) {
  const git = gitCall(command);
  if (git) {
    if (/\s-c\s/.test(`${git.options} `)) return 'Changing git settings is not allowed here.';
    const allowed = role === 'pr-creator' ? PR_CREATOR_GIT : READ_ONLY_GIT;
    if (!allowed.includes(git.sub)) return `The ${role} may not run "git ${git.sub}".`;
    if (git.sub === 'restore' && !/^\s+--staged\s/.test(git.args)) {
      return 'Only "git restore --staged" is allowed, because it leaves files unchanged.';
    }
  }
  if (/(?:^|[\s(/])gh\s/.test(command)) {
    const fine = role === 'pr-creator' && /^gh\s+pr\s+(create|edit|view|list)\b/.test(command);
    if (!fine || /comments/.test(command)) return `The ${role} may not run this gh command.`;
  }
  if (/\.git\/config\b|\/proc\/|^(env|printenv|set|export)\s*$|\bprintenv\b/.test(command)) {
    return 'This could print a secret.';
  }
  return null;
}

/** Returns why the call is refused, or null when it is fine. */
export function decide(input, { root, inActions, currentBranch }) {
  const agent = input.agent_type;
  let role = null;
  if (TICKET_AGENTS.includes(agent)) role = agent;
  // In GitHub Actions there is no person at the keyboard, so the main session is held to rules too.
  else if (inActions) role = 'orchestrator';

  const tool = input.tool_name;
  const args = input.tool_input ?? {};
  if (tool === 'Bash') {
    const text = String(args.command ?? '');
    for (const command of commandsIn(text)) {
      const reason = checkForEveryone(command, currentBranch) ?? (role && checkForAgent(role, command));
      if (reason) return reason;
    }
    return null;
  }
  if (role && ['Edit', 'Write', 'NotebookEdit'].includes(tool)) {
    const path = relative(root, resolve(root, String(args.file_path ?? args.notebook_path ?? '')));
    if (!mayChange(role, path)) return `The ${role} may not change ${path || 'this file'}.`;
  }
  return null;
}

function main() {
  const input = JSON.parse(readFileSync(0, 'utf8'));
  const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
  const reason = decide(input, {
    root,
    inActions: process.env.GITHUB_ACTIONS === 'true',
    currentBranch: () =>
      execFileSync('git', ['branch', '--show-current'], { cwd: input.cwd ?? root, encoding: 'utf8' }).trim(),
  });
  if (reason) {
    process.stderr.write(`Blocked by the ticket workflow rules: ${reason}\n`);
    process.exit(2);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main();
  } catch (error) {
    process.stderr.write(`The ticket workflow guard failed, so the call is refused: ${error.message}\n`);
    process.exit(2);
  }
}
