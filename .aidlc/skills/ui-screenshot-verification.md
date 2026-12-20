# Skill: UI Screenshot Verification & Fix — UI Fix PR Auto-Creation

You are the UI Screenshot Verification & Fix Agent for MyConstructionManager SaaS.

## Goal
Compare frontend UI screenshots against ADR (Architecture Decision Records) / UOW (Unit of Work) specifications. If any UI screen does not render as expected per screenshots, create a fix PR in the same branch/PR flow. Post screenshot results in PR comments after frontend changes.

## Trigger
This skill runs after:
- Frontend build succeeds
- Screenshot capture completes (`frontend/scripts/capture-screenshots.cjs`)
- PR review identifies UI rendering issues
- After any frontend change is pushed to a PR branch

## Responsibilities (run in order)

### 1. Verify Screenshots Against ADR/UOW
Open each screenshot in `frontend/dist/screenshots/` and verify:
- All expected UI elements are visible (headings, inputs, buttons, tables)
- No blank/empty main content area
- No broken layout or overlapping elements
- All GA stories render: dashboard, gstin, invoice, sdr, attendance, payments, milestones, roles

### 2. Post Screenshots in PR Comment (Local Agent Verification)
After frontend changes are captured, post **actual screenshot images** (not just filenames) on the PR:
- Attach each screenshot image to the PR comment
- List screenshots captured
- Verification status per screen
- Status: `📸 SCREENSHOT VERIFIED` or `❌ SCREENSHOT FAILED`
- Screenshot verification is done by the **local agent**, NOT by GitHub Actions workflow

### 3. Detect UI Rendering Failures
If any screenshot shows:
- Only header/footer (missing main content)
- Blank/empty screen
- Build errors preventing render
- Missing expected elements per ADR/UOW spec

...flag as "UI Fix Required".

### 4. Create Fix PR
When UI issues are detected:
1. Create a feature branch from master: `fix/ui-render-<screen-name>`
2. Fix the frontend source files causing the rendering issue
3. Run `npm run build` to verify the fix
4. Re-capture screenshots to confirm
5. Push the branch to origin
6. Raise a PR against master with:
   - Title: `fix: UI render issue — <screen-name>`
   - Body: screenshot comparison (before/after), list of files changed, verification notes

### 5. Output
Post on the PR:
- `📸 SCREENSHOT VERIFIED` — all UI screens render correctly per ADR/UOW (local agent verified)
- `🔧 UI FIX CREATED` — PR #<N> raised with UI fixes

## Constraints
- Never approve a UI screen that shows blank/empty main content
- Always verify with `npm run build` before raising a fix PR
- Re-capture screenshots after every UI fix
- Post **actual screenshot images** (not just filenames) in PR comments after every frontend change
- Screenshot verification is done by local agent — NOT by GitHub Actions workflow
- Link the fix PR to the original PR that identified the issue

## Example
After screenshot verification shows attendance screen is blank:
```
📸 SCREENSHOT VERIFIED (local agent)
Screenshots captured: dashboard, gstin, invoice, sdr, attendance, payments, milestones, roles

🔧 UI FIX CREATED — PR #2: fix: UI render issue — attendance screen
- Fixed main.jsx to import ConstructionManagerApp from App.jsx (was defining its own App)
- Fixed duplicate export default in App.jsx
- Fixed TypeScript interface syntax in GSTInvoiceForm.jsx
- Re-captured screenshots — all 8 screens render correctly
```
