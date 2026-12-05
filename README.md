# MyConstructionManager — Construction Management Dashboard (Application Code)

Application code repository for the construction management dashboard SaaS (Indian market).

## Split of repos

| Repository | Purpose |
|------------|---------|
| `MyConstructionManager` (this repo) | **Application code only** — backend (FastAPI), frontend (React/Vite), Docker, CI/CD |
| `MyConstructionManagerAIDLC` | PRD, specs, AIDLC workspace, design, architecture |

## What's here

- `backend/` — FastAPI API (`main.py`, `requirements.txt`)
- `frontend/` — React + Vite frontend
- `Dockerfile` — multi-stage build (frontend builder, backend builder, runtime)
- `.dockerignore` — excludes node_modules, caches, secrets
- `docker-compose.yml` — local development
- `.env.example` — env vars + premium feature flags
- `.github/workflows/ci-cd.yml` — CI/CD: lint/test → build/push Docker image → GitHub release on tags

## Docker Hub

Images are published to: `docker.io/prasoldo-hakpure/myconstructionmanager`

Tags:
- `latest` — default branch (master)
- `<semver>` — version releases from git tags (`v*`)

## Premium features (feature flags)

Premium features are gated behind flags in `.env` and enabled downstream for premium customers by:

https://github.com/0NEX/0NEX-ProjectManager

This downstream consumer builds on the Docker image released from this repo and toggles premium features via `FEATURE_FLAGS`:

- `FEATURE_FLAG_MULTI_PROJECT_PORTFOLIO`
- `FEATURE_FLAG_E_INVOICING_IRN`
- `FEATURE_FLAG_SSO_AUDIT_LOGS`
- `FEATURE_FLAG_API_ACCESS`
- `FEATURE_FLAG_DOCUMENT_APPROVAL_WORKFLOWS`

## Versioning

Application code is versioned via git tags (`v1.0.0`, etc.). Each tag triggers a Docker Hub build + GitHub release.

Branch: `master`

## License

See [LICENSE](LICENSE).
