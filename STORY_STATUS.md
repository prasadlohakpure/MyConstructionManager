# Story Status Report — MyConstructionManager (GA Features)

## Completed Stories (Backend + Frontend + Tests + Screenshots)

| Story ID | Title | Tier | Backend Routes | Frontend UI | Backend Tests | Frontend Tests | Screenshot |
|----------|-------|------|----------------|-------------|---------------|----------------|------------|
| US-1.1 | GST Invoice Generation | GA, Must | `/api/v1/invoices` (CRUD + PDF) | `GSTInvoiceForm.jsx` | `test_invoices.py` | `ui.spec.js` | `invoice.png` |
| US-1.2 | GSTIN Validation | GA, Must | `/api/v1/gstin/validate`, `/api/v1/gstin/state/{gstin}` | `GSTINValidator.jsx` | `test_gstin.py` | `ui.spec.js` | `gstin.png` |
| US-2.1 | Mobile SDR Form | GA, Must | `/api/v1/sdr` (CRUD + sync) | `SDRForm.jsx` | `test_sdr.py` | `ui.spec.js` | `sdr.png` |
| US-2.2 | Offline Capture & Sync | GA, Must | `/api/v1/sdr/{id}/submit-offline`, `/sync`, `/retry-sync`, etc. | `SDRForm.jsx` | `test_sdr.py` | `ui.spec.js` | `sdr.png` |
| US-3.1 | Shared-Phone Crew Attendance | GA, Must | `/api/v1/attendance/check-in`, `/check-out` | `CrewAttendance.jsx` | `test_attendance.py` | `ui.spec.js` | `attendance.png` |
| US-3.2 | Supervisor OTP Attestation | GA, Must | `/api/v1/attendance/{id}/attest` | `CrewAttendance.jsx` | `test_attendance.py` | `ui.spec.js` | `attendance.png` |
| US-6.3 | UPI Payments | GA, Must | *(not yet implemented in backend)* | `UpiPayments.jsx` | — | `ui.spec.js` | `payments.png` |
| US-8.1 | Project Dashboard | GA, Must | *(not yet implemented in backend)* | `ProjectDashboard.jsx` | — | `ui.spec.js` | `dashboard.png` |
| US-8.2 | Role-Based Access | GA, Must | *(not yet implemented in backend)* | `RoleBasedAccess.jsx` | — | `ui.spec.js` | `roles.png` |

## Partially Implemented Stories

| Story ID | Title | Gap |
|----------|-------|-----|
| US-6.3 | UPI Payments | Frontend UI exists (`UpiPayments.jsx`), screenshot captured. No backend routes yet. |
| US-8.1 | Project Dashboard | Frontend UI exists (`ProjectDashboard.jsx`), screenshot captured. No backend dashboard route yet. |
| US-8.2 | Role-Based Access | Frontend UI exists (`RoleBasedAccess.jsx`), screenshot captured. No backend auth/roles routes yet. |

## Remaining Stories (Not Started)

| Story ID | Title | Tier | Notes |
|----------|-------|------|-------|
| US-4.x | Milestone Billing | GA | Frontend `MilestoneBilling.jsx` exists, no backend routes |
| US-5.x | Purchase Orders | GA | Frontend `PurchaseOrderForm.jsx` exists, no backend routes |
| US-7.x | Premium features | Premium | Downstream in 0NEX/0NEX-ProjectManager |

## Test Status

**Backend:** 46 passed, 1 skipped (PDF generation - reportlab not available)
- `test_attendance.py`: 13 passed (US-3.1/US-3.2)
- `test_gstin.py`: 10 passed (US-1.2)
- `test_invoices.py`: 6 passed (US-1.1)
- `test_plugins.py`: 3 passed
- `test_sdr.py`: 14 passed (US-2.1/US-2.2)

**Frontend:** Playwright tests exist at `frontend/tests/ui.spec.js` covering all 9 UI screens. Requires running server at localhost:8000.

## CI/CD Status

- **Workflow**: `.github/workflows/ci-cd.yml`
- **lint-and-test job**: Runs flake8 + pytest + frontend build on every push/PR to master
- **docker-build-and-push job**: Runs only on tags (`v*`)
- **Current CI result**: FAILED on PR #1 merge (https://github.com/prasoldo-hakpure/MyConstructionManager/actions/runs/50604900744)
- **Local verification**: flake8 clean, 46/47 tests pass, frontend build succeeds, Docker build succeeds

## Screenshots Captured

8 screenshots saved to `frontend/dist/screenshots/`:
- `dashboard.png` — Project Dashboard (US-8.1)
- `gstin.png` — GSTIN Validator (US-1.2)
- `invoice.png` — GST Invoice Generation (US-1.1)
- `sdr.png` — Mobile SDR Form (US-2.1)
- `attendance.png` — Crew Attendance (US-3.1/US-3.2)
- `payments.png` — UPI Payments (US-6.3)
- `milestones.png` — Milestone Billing
- `roles.png` — Role-Based Access (US-8.2)

## Backend Modules

| Module | File | Routes | Tests |
|--------|------|--------|-------|
| GSTIN Validation | `backend/gstin.py` | 2 routes | `test_gstin.py` |
| GST Invoices | `backend/invoices.py` | 6 routes | `test_invoices.py` |
| SDR | `backend/sdr.py` | 12 routes | `test_sdr.py` |
| Attendance | `backend/attendance.py` | 7 routes | `test_attendance.py` |
| Plugins | `backend/plugins/` | Plugin system | `test_plugins.py` |
