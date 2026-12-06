# MyConstructionManager — Construction Management Dashboard (Application Code)
# Multi-stage build: backend + frontend, single deployable image.

# ============================================================
# Stage 1: Build frontend (React/Vite)
# ============================================================
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json* ./
RUN npm ci
COPY frontend/ .
RUN npm run build

# ============================================================
# Stage 2: Build backend (Python/FastAPI)
# ============================================================
FROM python:3.11-slim AS backend-builder
WORKDIR /app/backend
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1
COPY backend/requirements.txt .
RUN pip install --no-cache-dir --target=/app/backend/deps -r requirements.txt
COPY backend/ .

# ============================================================
# Stage 3: Runtime image
# ============================================================
FROM python:3.11-slim AS runtime
WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=8000 \
    ENVIRONMENT=production \
    PYTHONPATH=/app/backend/deps \
    PLUGIN_DIR=/app/plugins

# Install runtime deps + curl for healthchecks
RUN apt-get update && apt-get install -y --no-install-recommends curl ca-certificates && rm -rf /var/lib/apt/lists/*

COPY --from=backend-builder /app/backend/deps ./backend/deps
COPY --from=backend-builder /app/backend ./backend
COPY --from=frontend-builder /app/frontend/dist ./backend/static
COPY --from=frontend-builder /app/frontend/plugins ./plugins
RUN useradd -m -s /bin/bash appuser && chown -R appuser:appuser /app
USER appuser

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=10s --start-period=10s --retries=3 \
  CMD curl -sf http://localhost:${PORT}/health || exit 1

CMD ["python", "backend/main.py"]
