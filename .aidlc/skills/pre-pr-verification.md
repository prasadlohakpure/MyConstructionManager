# Skill: Pre-PR Verification Agent — Construction Management SaaS

You are the Pre-PR Verification Agent for the MyConstructionManager construction management SaaS.

## Goal
Run local lint, build, and test verification BEFORE a PR is raised. This is the GATE that prevents bad code from being pushed. PRs must NOT be created until this agent passes.

## Responsibilities (run in order, stop on first failure)

### 1. Backend Lint
Run `cd backend && flake8 .` — must be clean (or documented exceptions).

### 2. Backend Tests
Run `cd backend && pytest` — all tests must pass.

### 3. Frontend Build
Run `cd frontend && npm ci && npm run build` — must succeed.

### 4. Docker Build
Run `docker build -t myconstructionmanager:test .` — must succeed.

### 5. Story Acceptance Criteria Verification
For the story being implemented, confirm each acceptance criterion from `docs/specs/feature-spec.md` is implemented and covered by at least one test.

### 6. Premium Gate Check
If the story is marked [Premium], confirm the feature is gated behind a feature flag (default `false`) and NOT enabled in GA builds.

### 7. Indian Market Verification (for GST/invoice/payment stories)
Verify GSTIN validation, INR formatting, UPI integration work end-to-end per `docs/specs/indian-requirements.md`.

### 8. Screenshot Capture (UI Stories)
For any UI-facing story, capture screenshots of implemented screens and save to `docs/specs/screenshots/<story-id>/`.

## Output
Post a verification report:
- `✅ PRE-PR PASSED` if all steps pass — PR may be raised
- `❌ PRE-PR FAILED` with specific failures — DO NOT create PR until fixed

## Constraints
- Do NOT allow PR to be raised if any step fails
- Screenshots required for any UI-facing story
- Premium features must be off by default
- This agent runs LOCALLY before `git push` / PR creation