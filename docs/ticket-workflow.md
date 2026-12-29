# From ticket to pull request

You step in at two points: approving the ticket, and reviewing the pull request.

1. **You open an issue** with a rough note of what you want.
2. **The spec agent writes the full description** and asks its questions in a comment. The issue gets the label `needs-answers`.
3. **You answer in a comment.** The spec agent works your answers in. It asks again if something is still open. Otherwise it adds a todo checklist, and the issue gets `spec-ready`.
4. **You approve:** tick the todos you want built, then add the label `approved`. Todos you leave unticked are not built.
5. **Separate agents develop, test and review**, then open a pull request. You're asked for a review, and the issue gets `pr-open`. If something stops the build, the issue gets `blocked` and a comment that says why.
6. **You review and merge.**

You can run the same stages by hand in Claude Code with `/ticket-spec <number>` and `/ticket-build <number>`.

## Good to know

- **Changing a finished spec:** edit the description or write a comment, then add `needs-spec`. This removes `approved` and the ticks, so you approve again.
- **After `blocked`:** answer in a comment. The spec is updated, you approve again, and the build continues on the same branch, after merging main into it.
- **Feature specs:** each feature's spec is saved in `docs/specs/` as part of its pull request. `CLAUDE.md` tells every agent to read it before changing that feature.
- **`@claude`** works on pull requests, for example to ask for a change during your review. It doesn't work on issues, because that would skip your approval.
- **Keep tickets small.** A build stops after 50 minutes, because the GitHub access it uses expires after an hour.
- **Allowing another person:** add their username to `.github/ticket-allowed-users.json` in a pull request. They also need write access to the repository. Issues and comments by anyone else are ignored.
- **Changing the workflow itself:** agents can't edit `.claude/`, `.github/` or `CLAUDE.md` in a ticket. Change those in a normal pull request.

## Setup, once

1. **Claude GitHub App and the secret `CLAUDE_CODE_OAUTH_TOKEN`:** done.
2. **Create the labels** with `node .claude/scripts/ticket.mjs setup-labels`.
3. **Protect main** under Settings, Rules, Rulesets, New branch ruleset. Target the default branch, set enforcement to Active, leave the bypass list empty, and turn on:
   - Restrict deletions
   - Block force pushes
   - Require a pull request before merging. Leave the required approvals at 0, because GitHub doesn't let you approve your own pull requests.
   - Require status checks to pass, with the check `checks`. It appears in the list after CI has run once.

The issue workflows only start once their files are on main. For an issue that was opened before that, add `needs-spec`.

## Test tickets

### 1. Should end with a pull request

> **Title:** Show a tagline under the app name
>
> Under "Taxi Beifahrer" on the start screen, show the text "Know where to drive next" in a smaller size than the app name. Nothing else changes.

Expected: a spec with a todo checklist and `spec-ready`. Tick the todos and add `approved`. A pull request opens, CI runs on it, and you're asked for a review.

### 2. Should end up blocked

> **Title:** Add a support button
>
> Add a button to the start screen that opens our support contact. We haven't decided yet whether that is a phone number, an email address or a web page. Don't pick one for us.

Expected: a question and `needs-answers`. Add `approved` anyway, without answering. The build stops before any code, comments on the issue, and replaces `approved` with `blocked`.
