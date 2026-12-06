# MyConstructionManager - Construction Management Dashboard SaaS

## Overview

A complete SaaS offering for construction management, designed specifically for the Indian market. Built with a multi-agent design team using aidlc, featuring comprehensive specs, agent team architecture, and full application code.

## Repository Structure

```
/MyConstructionManager/
├── backend/                 # Flask backend API
│   ├── main.py              # Main application with all API endpoints
    app.py                    # Main application entry point
    gstin.py                  # GSTIN validation module
    invoices.py               &lt;!-- GST invoice generation -->
    sdr.py                   &lt;!-- Site Daily Report module -->
    attendance.py            &lt;!-- Labor attendance module -->
    test_*.py                - Test files
/frontend/                   # React frontend application
  src/
    App.jsx                  # Main app router
    GSTInvoiceForm.jsx       # GST invoice form component
    GSTINValidator.jsx       # GSTIN validation component
    SDRForm.jsx              &lt;!-- Site Daily Report form -->
    CrewAttendance.jsx       &lt;!-- Crew attendance component
    MilestoneBilling.jsx     # Milestone billing UI
    UpiPayments.jsx          # UPI payments UI
    ProjectDashboard.jsx     # Project dashboard UI
    RoleBasedAccess.jsx      &lt;!-- Role-based access UI -->
    styles/design-tokens.css - Design system tokens
  tests/ui.spec.js           &lt;!-- Playwright UI tests -->
Dockerfile                   # Multi-stage Docker build
docker-compose.yml           # Docker Compose configuration
README.md                    # This file
.gitignore                   &lt;!-- Git ignore rules -->
.env.example                 &lt;!-- Environment variables example</env.example></frontend/dist/assets>

## Agent Team (11 Agents)

All agents registered in `.aidlc/workspace.yaml`:

| Agent | Role | Status |
|-------|------|--------|
| market-researcher | Indian construction market research | ✅ Complete |
| competitor-analyst | Competitor gap analysis | ✅ Complete |
| product-manager | PRD & specs authoring | ✅ Complete |
| ux-ui-designer | UI/UX design system | ✅ Complete |
| solutions-architect | Technical architecture | ✅ Complete |
| indian-market-adaptor | Indian market adaptations | ✅ Complete |
| pre-pr-verification | Pre-PR validation | ✅ Complete |
| test-verifier | Test verification | ✅ Complete |
| pr-raiser | PR creation | ✅ Complete |
| pr-reviewer | PR review | ✅ Complete |
| release-manager | Version tagging & release | ✅ Complete |

## Spec Documents (32 files)

All specs in `MyConstructionManagerAIDLC` repo:

| Area | Files | Status |
|------|-------|--------|
| Market Research | docs/market-research/ (5 files) | ✅ Complete |
| Competitor Analysis | docs/competitor-analysis/ (5 files) | ✅ Complete |
| Product Specs | docs/specs/ (6 files) | ✅ Complete |
| UX/UI Design | docs/design/ (5 files) | ✅ Complete |
| Solutions Architecture | docs/architecture/ (6 files) | ✅ Complete |
| Indian Market Adaptations | docs/indian-market/ (5 files) | ✅ Complete |

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| GET /health | GET | Health check |
| GET / | GET | API info |
| POST /api/v1/gstin/validate | POST | GSTIN validation |
| GET /api/v1/gstin/state/{gstin} | GET | Get GST state code |
| POST /api/v1/invoices | POST | Create GST invoice |
| GET /api/v1/invoices/{invoice_number} | GET | Get invoice |
| GET /api/v1/invoices | GET | List invoices |
| GET /api/v1/invoices/{invoice_number}/pdf | GET | Download invoice PDF |
| GET /api/v1/gst/suggest-rate/{contract_type} | GET | GST rate suggestion |
| POST /api/v1/sdr | POST | Create SDR |
| GET /api/v1/sdr/{sdr_id} | GET | Get SDR |
| GET /api/v1/sdr | GET | List SDRs |
| POST /api/v1/sdr/{sdr_id}/photos | POST | Upload SDR photo |
| POST /api/v1/sdr/{sdr_id}/submit-offline | POST | Submit offline SDR |
| POST /api/v1/sdr/{sdr_id}/sync | POST | Sync SDR |
| POST /api/v1/sdr/{sdr_id}/retry-sync | POST | Retry sync |
| POST /api/v1/sdr/{sdr_id}/mark-sync-failed | POST | Mark sync failed |
| GET /api/v1/sdr/pending-sync | GET | List pending SDRs |
| GET /api/v1/sdr/failed-sync | GET &lt;!-- List failed SDRs -->
| GET /api/v1/sdr/sync-summary | GET &lt;!-- Sync summary -->
| POST /api/v1/labor | POST | Create labor record |
| GET /api/v1/labor/{labor_id} | GET | Get labor |
| GET /api/v1/labor | GET | List labors |
| POST /api/v1/attendance/check-in | POST | Check in laborer |
| POST /api/v1/attendance/check-out | POST | Check out laborer |
| POST /api/v1/attendance/{attendance_id}/attest | POST | Attest attendance |
| GET /api/v1/attendance/{attendance_id} | GET &lt;!-- Get attendance -->
| GET /api/v1/attendance | GET --&gt; List attendances

## GitHub Repositories

| Repository | Purpose | URL |
|------------|---------|-----|
| MyConstructionManager | Application code | https://github.com/prasoldo-hakpure/MyConstructionManager |
| MyConstructionManagerAIDLC | Specs & AIDLC workspace | https://github.com/prasoldo-hakpure/MyConstructionManagerAIDLC |

## Docker

- Image: `prasoldo-hakpure/myconstructionmanager_oss`
- Build: `docker build -t prasoldo-hakpure/myconstructionmanager_oss .`
- Run: `docker run -p 8000:8000 prasoldo-hakpure/myconstructionmanager_oss`
- Docker Hub: https://hub.docker.com/r/prasoldo-hakpure/myconstructionmanager_oss

## Premium Features (SaaS Tiers)

| Tier | Price (INR/month) | Features |
|------|-------------------|----------|
| Starter (GA) | ₹499-999/project/month | GA features only |
| Growth (GA) | ₹2,499-4,999/month | GA + portfolio, AI scheduling |
| Enterprise (Premium) | ₹9,999-24,999/month | All premium features |

Premium features (in 0NEX/0NEX-ProjectManager downstream):
- Multi-project portfolio
- SSO & audit logs
- E-invoicing IRN
- Vendor portal
- Custom dashboards
- API access
- White-label
- Dedicated support

## GitHub Actions CI/CD

- Lint & test on every push
- Docker build & push on master branch
- Docker build & push on tags (v*)
- Docker Hub integration

## How to Run Locally

```bash
# Backend
cd backend
pip install -r requirements.txt
python main.py

# Frontend
cd frontend
npm install
npm run dev

# Or use Docker
docker compose up --build
```

Then visit http://localhost:8000

## Premium Features (Downstream - 0NEX/0NEX-ProjectManager)

Premium features are NOT in this repo. They're built downstream:
- Multi-project portfolio dashboard
- SSO & audit logs
- E-invoicing IRN integration
- Vendor portal & payment reminders
- Approval workflows (RFI/Submittal/Transmittal)
- Custom dashboards & scheduled reports
- API access & white-label
- Regional languages + voice-to-text

All premium features are gated behind feature flags.