---
name: ticket-spec
description: Turns a rough GitHub issue into a full description with questions, or with a todo checklist once they are answered.
argument-hint: <issue number>
disable-model-invocation: true
allowed-tools: Bash(node .claude/scripts/ticket.mjs *) Read Write(.ticket/**)
---

Write the spec for issue $0.

Use only `.ticket/ticket.md`. It holds the issue description and the comments of allowed people. Never read other comments. Never add the label `approved`. Don't ask the person anything: open points belong in the spec's "Open questions".

1. Run `node .claude/scripts/ticket.mjs show $0`. If it fails, report the reason and stop.
2. Start the `spec-writer` agent and wait for it. Tell it the ticket is in `.ticket/ticket.md`.
3. Save its answer, unchanged, to `.ticket/spec.md`. Leave out anything before "## Spec" and any code fence around it.
4. Run `node .claude/scripts/ticket.mjs publish-spec $0`. It checks the spec, adds it to the issue, and comments with the questions (`needs-answers`) or a request to approve (`spec-ready`). If it names problems, send them to the `spec-writer` and try again, at most twice.

Finish with one line: whether the spec was published, and whether it needs answers or approval.
