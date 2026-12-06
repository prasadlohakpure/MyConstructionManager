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
- `.env.example` — env vars (GA only; no premium flags)
- `.github/workflows/ci-cd.yml` — CI/CD: lint/test → build/push Docker image → GitHub release on tags

## Docker Hub

Images are published to: `docker.io/prasoldo-hakpure/myconstructionmanager_oss`

Tags:
- `latest` — default branch (master)
- `<semver>` — version releases from git tags (`v*`)

## Downstream consumer (premium features)

Premium features are NOT built in this repo. They are built downstream by:

https://github.com/0NEX/0NEX-ProjectManager

That consumer builds on the Docker image released from this repo and adds premium capabilities on top.

## Versioning

Application code is versioned via git tags (`v1.0.0`, etc.). Each tag triggers a Docker Hub build + GitHub release.

Branch: `master`

## License

See [LICENSE](LICENSE).
