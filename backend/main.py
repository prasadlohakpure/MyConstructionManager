"""MyConstructionManager backend — Construction Management Dashboard API."""

import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from typing import Optional

from gstin import validate_gstin, state_code_from_gstin

app = FastAPI(title="MyConstructionManager", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class GSTINValidateRequest(BaseModel):
    gstin: str


class GSTINValidateResponse(BaseModel):
    valid: bool
    state_code: Optional[str] = None
    error: Optional[str] = None


@app.get("/health")
def health():
    """Healthcheck endpoint used by Docker HEALTHCHECK and load balancers."""
    return {
        "status": "healthy",
        "service": "myconstructionmanager",
        "version": os.getenv("APP_VERSION", "0.1.0"),
        "environment": os.getenv("ENVIRONMENT", "development"),
    }


@app.get("/")
def root():
    return {"message": "MyConstructionManager API", "docs": "/docs"}


@app.post("/api/v1/gstin/validate", response_model=GSTINValidateResponse)
def validate_gstin_endpoint(req: GSTINValidateRequest):
    """Validate a GSTIN and return state code for CGST/SGST vs IGST
    determination.

    Implements US-1.2 GSTIN Validation (GA, Must):
      - Validates 15-char GSTIN format + checksum
      - Returns state code (first 2 chars) for tax determination
      - Invalid GSTIN returns error (blocks invoice submission downstream)
    """
    valid, state_code, error = validate_gstin(req.gstin)
    return GSTINValidateResponse(
        valid=valid,
        state_code=state_code,
        error=error,
    )


@app.get("/api/v1/gstin/state/{gstin}")
def gstin_state_code(gstin: str):
    """Return state code for a valid GSTIN (for CGST/SGST vs IGST logic)."""
    state_code = state_code_from_gstin(gstin)
    if state_code is None:
        raise HTTPException(status_code=400, detail="Invalid GSTIN")
    return {"gstin": gstin.upper(), "state_code": state_code}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", "8000")))
