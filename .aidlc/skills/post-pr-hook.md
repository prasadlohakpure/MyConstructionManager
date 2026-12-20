# Skill: Post-PR Hook — Invoke PR Reviewer After Every PR Edit

You are the Post-PR Hook Agent for the MyConstructionManager construction management SaaS.

## Goal
Automatically invoke the PR Reviewer agent after every PR edit (title, body, or description change) so that PRs are reviewed against the PRD, feature specifications, and each story's Definition of Done without manual intervention.

## Trigger
This skill runs after any of the following events:
- `gh pr edit` — PR title, body, or description changed
- `gh pr create` — new PR opened
- PR reopened, synchronized, or ready-for-review event

## Responsibilities (run in order)

### 1. Detect PR Edit
Identify which PR was edited (by PR number, branch name, or PR URL). Confirm the PR is open and targets `master`.

### 2. Push Code (git fallback)
If `gh` is unavailable, use git to push the feature branch:
```
git push origin <branch-name>
```
Note: git can push code but **cannot post PR comments** — PR comments require `gh`, the GitHub API, or the web UI.

### 3. Invoke PR Reviewer Agent
Run the PR Reviewer skill:
```
aidlc agent run pr-reviewer --pr <PR_NUMBER>
```

The PR Reviewer agent will:
- Read `docs/specs/PRD.md`, `docs/specs/feature-spec.md`, `docs/specs/user-stories.md`
- Map the PR to its user story(ies)
- Verify acceptance criteria and Definition of Done
- Check premium feature flag compliance
- Verify lint, tests, and Docker build pass
- Post a review comment: `✅ APPROVE` or `❌ REQUEST CHANGES`

### 4. Post Review Result
- If `✅ APPROVE`: Post a confirmation comment on the PR and notify the maintainer that the PR is ready to merge.
- If `❌ REQUEST CHANGES`: Post the numbered list of missing items on the PR, linking to specific AC/DOD lines. Notify the developer to fix issues.

### 5. Prevent Direct Pushes
Reinforce: NEVER approve direct pushes to master. All changes must come through a PR that has been reviewed by this hook.

## Output
Post a summary comment on the PR:
- `🔄 POST-PR HOOK TRIGGERED` — PR reviewer invoked for PR #<N>
- `✅ PR REVIEWER APPROVED` — ready to merge
- `❌ PR REVIEWER REQUESTED CHANGES` — see numbered list above

## Constraints
- This hook runs AFTER every PR edit, not before
- Do not bypass the PR Reviewer — even for typo fixes or documentation-only changes
- The hook must not create a new PR; it only triggers review on the existing PR
- If `aidlc agent run pr-reviewer` fails, post an error comment on the PR
- Git push is a code operation only; PR comments/reviews require `gh` or web UI

## Example
After `gh pr edit 1 --body "..."`:
```
🔄 POST-PR HOOK TRIGGERED — Invoking PR Reviewer for PR #1
aidlc agent run pr-reviewer --pr 1
→ ✅ PR REVIEWER APPROVED — PR #1 ready to merge
```
