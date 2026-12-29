// Pure helpers shared by ticket.mjs and guard.mjs. No side effects here.

export const SPEC_SECTIONS = [
  'Goal',
  'Behaviour',
  'Error cases',
  'Acceptance criteria',
  'Todo',
  'Out of scope',
  'Open questions',
];

/** Marks comments written by this workflow, so they are never read as answers. */
export const COMMENT_MARK = '<!-- ticket-workflow -->';

const SPEC_START = /^## Spec[ \t]*$/m;

const normalise = (text) => (text ?? '').replace(/\r\n?/g, '\n');

/** Splits an issue description into the person's own text and the spec, or null if there is none. */
export function splitBody(body) {
  const text = normalise(body);
  const match = SPEC_START.exec(text);
  if (!match) return { request: text.trimEnd(), spec: null };
  return {
    request: text.slice(0, match.index).trimEnd(),
    spec: text.slice(match.index).trim(),
  };
}

/** Puts the spec at the end of the description, replacing an earlier one. */
export function withSpec(body, spec) {
  return `${splitBody(body).request}\n\n${normalise(spec).trim()}\n`.trimStart();
}

export function specSection(spec, name) {
  const lines = normalise(spec).split('\n');
  const start = lines.findIndex((line) => line.trim().toLowerCase() === `### ${name}`.toLowerCase());
  if (start < 0) return null;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => /^#{1,3} /.test(line));
  return (end < 0 ? rest : rest.slice(0, end)).join('\n').trim();
}

/** Problems with the shape of a spec. Open questions are allowed here. */
export function specProblems(spec) {
  const text = normalise(spec).trim();
  const problems = [];
  if (!/^## Spec[ \t]*\n/.test(text)) problems.push('It must start with "## Spec".');
  for (const name of SPEC_SECTIONS) {
    if (!specSection(text, name)) problems.push(`The section "### ${name}" is missing or empty.`);
  }
  const criteria = specSection(text, 'Acceptance criteria');
  if (criteria && !/^\d+\. \S/m.test(criteria)) {
    problems.push('The acceptance criteria must be a numbered list.');
  }
  // The checklist is only final once nothing is open.
  if (problems.length === 0 && !hasOpenQuestions(text)) problems.push(...todoProblems(text));
  return problems;
}

const criteriaNumbers = (spec) =>
  [...(specSection(spec, 'Acceptance criteria') ?? '').matchAll(/^(\d+)\. \S/gm)].map((match) => Number(match[1]));

/** The checklist items, each with the criteria that prove it, written as "- [ ] Text (AC1, AC2)". */
export function todoItems(spec) {
  return [...(specSection(spec, 'Todo') ?? '').matchAll(/^[-*] \[([ xX])\] (.+)$/gm)].map(([, mark, text]) => ({
    ticked: mark !== ' ',
    text: text.trim(),
    criteria: [...(/\((AC\d+(?:, ?AC\d+)*)\)\s*$/.exec(text)?.[1] ?? '').matchAll(/\d+/g)].map((n) => Number(n[0])),
  }));
}

function todoProblems(spec) {
  const items = todoItems(spec);
  const known = criteriaNumbers(spec);
  const used = items.flatMap((item) => item.criteria);
  const problems = [];
  if (items.length === 0) problems.push('The Todo section needs a checklist with "- [ ] " items.');
  for (const item of items) {
    if (item.criteria.length === 0) problems.push(`The todo "${item.text}" must end with its criteria, such as "(AC1)".`);
  }
  for (const n of known) {
    if (used.filter((u) => u === n).length !== 1) problems.push(`AC${n} must belong to exactly one todo.`);
  }
  for (const n of new Set(used)) if (!known.includes(n)) problems.push(`AC${n} is used in the Todo but doesn't exist.`);
  return problems;
}

/** What the person approved: the ticked items, and what must stay unbuilt. */
export function buildScope(spec) {
  const items = todoItems(spec);
  const list = (some) => some.map((item) => `- ${item.text}`).join('\n') || '- None';
  const ticked = items.filter((item) => item.ticked);
  return [
    '# Build only this',
    '',
    list(ticked),
    '',
    `Acceptance criteria that apply: ${ticked.flatMap((item) => item.criteria).map((n) => `AC${n}`).join(', ')}`,
    '',
    '# Not approved, do not build',
    '',
    list(items.filter((item) => !item.ticked)),
    '',
  ].join('\n');
}

/** Where the spec of a built feature is kept. */
export function specPath(number, title) {
  const slug = title.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 50).replace(/^-+|-+$/g, '');
  return `docs/specs/${number}-${slug || 'ticket'}.md`;
}

/** Only the single word "None" counts as having no open questions. */
export function hasOpenQuestions(spec) {
  const text = specSection(spec, 'Open questions');
  return text === null || !/^(?:[-*] )?none\.?$/i.test(text);
}

export function isTestFile(path) {
  return (
    /(^|\/)(__tests__|__mocks__)\//.test(path) ||
    /[-.](test|spec)\.[cm]?[jt]sx?$/.test(path) ||
    /(^|\/)jest[.-]setup\.[cm]?[jt]s$/.test(path)
  );
}

/** Files that define or enforce this workflow. Agents never change them. */
export function isProtectedFile(path) {
  return /^(\.claude|\.github|\.git)(\/|$)/.test(path) || /(^|\/)CLAUDE(\.local)?\.md$/.test(path);
}

/** Whether an agent may change this file, given relative to the repository root. */
export function mayChange(role, path) {
  if (path === '..' || path.startsWith('../') || path.startsWith('/')) return false;
  if (path.startsWith('.ticket/')) return role === 'pr-creator' || role === 'orchestrator';
  if (isProtectedFile(path) || path.startsWith('docs/specs/')) return false;
  if (role === 'developer') return !isTestFile(path);
  if (role === 'tester') return isTestFile(path);
  return false;
}

const SECRET_PATTERNS = [
  ['a private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['an Anthropic credential', /sk-ant-[A-Za-z0-9_-]{16,}/],
  ['a GitHub token', /\b(gh[pousr]_[A-Za-z0-9]{30,}|ghs_[A-Za-z0-9._-]{30,}|github_pat_[A-Za-z0-9_]{30,})/],
  ['an AWS access key', /\b(AKIA|ASIA)[0-9A-Z]{16}\b/],
  ['a Google API key', /\bAIza[0-9A-Za-z_-]{35}/],
  ['a Slack token', /\bxox[abprs]-[A-Za-z0-9-]{10,}/],
  [
    'a hard-coded credential',
    /\b(api[_-]?key|secret|token|password|passwd)\b["']?\s*[:=]\s*["'][A-Za-z0-9+/_=-]{20,}["']/i,
  ],
];

/** Names the kinds of secret found. Never returns the secret itself. */
export function findSecrets(text) {
  return SECRET_PATTERNS.filter(([, pattern]) => pattern.test(text)).map(([name]) => name);
}

export function isForbiddenInCommit(path) {
  return (
    isProtectedFile(path) ||
    /(^|\/)(node_modules|dist|\.expo|\.ticket)\//.test(path) ||
    (/(^|\/)\.env(\.|$)/.test(path) && !path.endsWith('.env.example')) ||
    /\.(pem|key|p8|p12|jks|keystore|mobileprovision)$/i.test(path)
  );
}
