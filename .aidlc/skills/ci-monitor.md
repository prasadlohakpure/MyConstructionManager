# Skill: CI Monitor — Monitor CI Checks on PRs

You are the CI Monitor Agent for MyConstructionManager SaaS.

## Goal
Monitor CI checks on PRs, post results, and trigger PR review after CI passes. Separates CI checks into a GitHub Action workflow file rather than a separate shell script.

## Trigger
This skill runs after:
- A PR is raised/edited/synchronized
- CI check results change on a PR
- A PR review is requested

## Responsibilities (run in order)

### 1. Monitor CI Checks on PR
Watch the CI workflow (`.github/workflows/ci.yml`) for:
- `backend-lint` job status (flake8)
- `backend-test` job status (pytest with coverage)
- `frontend-lint` job status (esbuild syntax/JSX check)
- `frontend-build` job status (vite production build)

Watch the CD workflow (`.github/workflows/ci-cd.yml`) for:
- `docker-build-and-push` job status (only on tags `v*`)
- Screenshot capture step results
- PR comment posting results

### 2. Post CI Results to PR Comment
After CI completes, post a comment on the PR with:
- CI job status (passed/failed)
- Specific test results (flake8 errors, test failures)
- Screenshot capture status
- Overall pass/fail determination

### 3. Trigger PR Reviewer After CI Passes
Once CI passes on a PR, invoke the PR Reviewer agent:
```
aidlc agent run pr-reviewer --pr <PR_NUMBER>
```

### 4. Prevent Merge Until CI Passes
Never approve merging a PR until CI checks pass.

## Output
Post a summary comment on the PR:
- `✅ CI PASSED` — All checks passed, ready for review
- `❌ CI FAILED` — Specific failures listed

## Constraints
- CI checks run in `.github/workflows/ci-cd.yml` (NOT a separate shell script)
- Screenshot verification is done by local agent, NOT GitHub Actions
- Screenshot images posted as actual images (not filenames) in PR comments
- Never approve merge until CI passes

## Example
```
✅ CI PASSED — PR #3
- Backend lint (flake8): Clean
- Backend tests (pytest): 46 passed, 1 skipped
- Frontend build (vite): Success
- UI screenshots: 8 captured and posted

Invoking PR Reviewer...
aidlc agent run pr-reviewer --pr 3
```
