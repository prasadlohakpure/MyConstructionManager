# MyConstructionManager — Construction Management Dashboard (Application Code)

Application code repository for the construction management dashboard SaaS (Indian market).

## Split of repos

| Repository | Purpose |
|------------|---------|
| `MyConstructionManager` (this repo) | **Application code only** — backend (FastAPI), frontend (React/Vite), Docker, CI/CD |
| `MyConstructionManagerAIDLC` | PRD, specs, AIDLC workspace, design, architecture |

## What's here

- `backend/` — FastAPI API (`main.py`, `requirements.txt`)
  - `gstin.py` — GSTIN validation + checksum + state code extraction
  - `invoices.py` — GST invoice generation, CGST/SGST/IGST calculation, PDF generation
  - `sdr.py` — Daily Site Report (SDR) creation, photo attachments, listing/filtering
  - `main.py` — FastAPI app with all API endpoints
  - `test_gstin.py`, `test_invoices.py`, `test_sdr.py` — unit tests
- `frontend/` — React + Vite frontend
- `Dockerfile` — multi-stage build (frontend builder, backend builder, runtime)
- `.dockerignore` — excludes node_modules, caches, secrets
- `docker-compose.yml` — local development
- `.env.example` — env vars (GA only; no premium flags)
- `.github/workflows/ci-cd.yml` — CI/CD: lint/test → build/push Docker image

## Docker Hub

Images are published to: `docker.io/prasoldo-hakpure/myconstructionmanager_oss`

Tags:
- `latest` — default branch (master)
- `<semver>` — version releases from git tags (`v*`)

## Downstream consumer (premium features)

Premium features are NOT built in this repo. They are built downstream by:

https://github.com/0NEX/0NEX-ProjectManager

That consumer builds on the Docker image released from this repo and adds premium capabilities on top.

## Implemented Features (GA / MVP)

### Epic 1: GST-Compliant Invoicing & Billing
- **US-1.1 GST Invoice Generation** — GST-compliant invoices linked to projects/milestones/POs/change orders, CGST/SGST/IGST calculation, PDF generation
- **US-1.2 GSTIN Validation** — GSTIN format + checksum validation, state code extraction for tax determination

### Epic 2: Daily Site Report (SDR)
- **US-2.1 Mobile SDR Form** — English/Hindi bilingual SDR, labor counts (own + subcontractor), work completed/planned, material consumed, delays/issues, photo attachments, per-project listing with date-range filtering

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| GET | `/api/v1/gstin/validate?gstin=...` | Validate GSTIN + return state code |
| GET | `/api/v1/gstin/state/{gstin}` | Get state code from GSTIN |
| POST | `/api/v1/invoices` | Create GST invoice (+ PDF) |
| GET | `/api/v1/invoices/{invoice_number}` | Get invoice by number |
| GET | `/api/v1/invoices` | List all invoices |
| GET | `/api/v1/invoices/{invoice_number}/pdf` | Download invoice PDF |
| GET | `/api/v1/gst/suggest-rate/{contract_type}` | Suggest GST rate (5%/12%/18%) |
| POST | `/api/v1/sdr` | Create Daily Site Report |
| GET | `/api/v1/sdr/{sdr_id}` | Get SDR by ID |
| GET | `/api/v1/sdr` | List SDRs (project/date/language filter) |
| POST | `/api/v1/sdr/{sdr_id}/photos` | Upload SDR photo attachment |

## Running Locally

```bash
# Backend
cd backend
pip install -r requirements.txt
python main.py

# Frontend
cd frontend
npm ci
npm run dev

# Docker
docker run -p 8000:8000 prasoldo-hakpure/myconstructionmanager_oss:latest
```

API docs (Swagger UI): http://localhost:8000/docs

## Running Tests

```bash
cd backend
pip install -r requirements.txt
pip install pytest flake8
flake8 .
pytest
```

## Versioning

Application code is versioned via git tags (`v1.0.0`, etc.). Each tag triggers a Docker Hub build + GitHub release.

Branch: `master`

## License

See [LICENSE](LICENSE).
