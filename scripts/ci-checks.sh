#!/bin/bash
# CI Checks Script — separate from main CI workflow
# Runs lint, tests, and other CI checks locally or in CI
# Usage: ./scripts/ci-checks.sh

set -e

echo "=== Running CI Checks ==="

# Backend lint
echo "--- Backend Lint (flake8) ---"
cd backend
flake8 .
echo "flake8 passed"

# Backend tests
echo "--- Backend Tests (pytest) ---"
pytest --cov=.
echo "pytest passed"

cd ..

echo "=== All CI Checks Passed ==="
