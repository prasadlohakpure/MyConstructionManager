"""MyConstructionManager backend — Construction Management Dashboard API."""

import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from typing import List, Optional

from datetime import date

from gstin import validate_gstin, state_code_from_gstin
from invoices import (
    Invoice,
    LineItem,
    generate_invoice_pdf,
    suggest_gst_rate,
)
from sdr import (
    create_sdr,
    get_sdr,
    list_sdrs,
    save_sdr_photo,
    sync_sdr,
    retry_sdr_sync,
    mark_sdr_sync_failed,
    list_pending_sync_sdrs,
    list_failed_sync_sdrs,
    get_sync_status_summary,
)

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


# ============================================================
# Invoice Management (US-1.1 — GA, Must)
# ============================================================

class InvoiceLineItem(BaseModel):
    description: str
    hsn_sac: str
    quantity: float
    unit: str
    rate: float


class InvoiceCreateRequest(BaseModel):
    invoice_number: str
    invoice_date: str  # ISO date string
    client_gstin: str
    vendor_gstin: str
    company_state_code: str
    items: List[InvoiceLineItem]
    gst_rate_percent: float
    place_of_supply_state_code: Optional[str] = None
    reverse_charge: bool = False
    linked_project: Optional[str] = None
    linked_milestone: Optional[str] = None
    linked_po: Optional[str] = None
    linked_change_order: Optional[str] = None


class InvoiceResponse(BaseModel):
    invoice_number: str
    invoice_date: str
    client_gstin: str
    vendor_gstin: str
    company_state_code: str
    place_of_supply_state_code: Optional[str]
    items: List[dict]
    gst_rate_percent: float
    reverse_charge: bool
    linked_project: Optional[str]
    linked_milestone: Optional[str]
    linked_po: Optional[str]
    linked_change_order: Optional[str]
    status: str
    subtotal: float
    cgst: float
    sgst: float
    igst: float
    taxable_value: float
    total: float
    created_at: str


# In-memory invoice store (replace with database in production)
_invoices: dict[str, Invoice] = {}


@app.post("/api/v1/invoices", response_model=InvoiceResponse, status_code=201)
def create_invoice(req: InvoiceCreateRequest):
    """Create a GST-compliant invoice.

    Implements US-1.1 GST Invoice Generation (GA, Must):
      - Invoice linked to project/milestone/PO/change order
      - GST calculation: CGST/SGST (intra-state) or IGST (inter-state)
      - GST-compliant PDF generation
      - Duplicate invoice number prevention within financial year
      - GSTIN validation before invoice creation
    """
    # Validate client GSTIN
    valid, _, error = validate_gstin(req.client_gstin)
    if not valid:
        raise HTTPException(
            status_code=400, detail=f"Invalid client GSTIN: {error}"
        )

    # Validate vendor GSTIN
    valid, _, error = validate_gstin(req.vendor_gstin)
    if not valid:
        raise HTTPException(
            status_code=400, detail=f"Invalid vendor GSTIN: {error}"
        )

    # Prevent duplicate invoice numbers
    if req.invoice_number in _invoices:
        raise HTTPException(
            status_code=409,
            detail=f"Invoice number '{req.invoice_number}' already exists",
        )

    # Parse invoice date
    try:
        invoice_date = date.fromisoformat(req.invoice_date)
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid invoice date format (use YYYY-MM-DD)",
        )

    # Build line items
    items = [
        LineItem(
            description=item.description,
            hsn_sac=item.hsn_sac,
            quantity=item.quantity,
            unit=item.unit,
            rate=item.rate,
        )
        for item in req.items
    ]

    # Create invoice (calculates GST automatically)
    invoice = Invoice(
        invoice_number=req.invoice_number,
        invoice_date=invoice_date,
        client_gstin=req.client_gstin,
        vendor_gstin=req.vendor_gstin,
        company_state_code=req.company_state_code,
        items=items,
        gst_rate_percent=req.gst_rate_percent,
        place_of_supply_state_code=req.place_of_supply_state_code,
        reverse_charge=req.reverse_charge,
        linked_project=req.linked_project,
        linked_milestone=req.linked_milestone,
        linked_po=req.linked_po,
        linked_change_order=req.linked_change_order,
    )

    # Generate PDF
    pdf_path = f"/tmp/invoice_{req.invoice_number}.pdf"
    generate_invoice_pdf(invoice, pdf_path)

    # Store invoice
    _invoices[req.invoice_number] = invoice

    return InvoiceResponse(**invoice.to_dict())


@app.get("/api/v1/invoices/{invoice_number}", response_model=InvoiceResponse)
def get_invoice(invoice_number: str):
    """Get an invoice by number."""
    if invoice_number not in _invoices:
        raise HTTPException(status_code=404, detail="Invoice not found")
    return InvoiceResponse(**_invoices[invoice_number].to_dict())


@app.get("/api/v1/invoices", response_model=List[InvoiceResponse])
def list_invoices():
    """List all invoices."""
    return [InvoiceResponse(**inv.to_dict()) for inv in _invoices.values()]


@app.get("/api/v1/invoices/{invoice_number}/pdf")
def download_invoice_pdf(invoice_number: str):
    """Download the GST-compliant invoice PDF."""
    if invoice_number not in _invoices:
        raise HTTPException(status_code=404, detail="Invoice not found")

    from fastapi.responses import FileResponse

    pdf_path = f"/tmp/invoice_{invoice_number}.pdf"
    if not os.path.exists(pdf_path):
        # Regenerate if missing
        generate_invoice_pdf(_invoices[invoice_number], pdf_path)

    return FileResponse(
        pdf_path,
        media_type="application/pdf",
        filename=f"invoice_{invoice_number}.pdf",
    )


@app.get("/api/v1/gst/suggest-rate/{contract_type}")
def suggest_gst_rate_endpoint(contract_type: str):
    """Get suggested GST rate for a contract type."""
    rate = suggest_gst_rate(contract_type)
    return {"contract_type": contract_type, "gst_rate_percent": rate}


# ============================================================
# Daily Site Report (SDR) — US-2.1 Mobile SDR Form (GA, Must)
# ============================================================

class SDRCreateRequest(BaseModel):
    report_date: str  # ISO date string
    project_id: str
    project_name: str
    weather: str
    labor_count_own: int
    labor_count_subcontractor: int
    work_completed: str
    work_planned: str
    material_consumed: str
    delays_issues: str
    language: str = "en"
    photos: Optional[List[dict]] = None
    reported_by: Optional[str] = None
    reported_by_name: Optional[str] = None


class SDRResponse(BaseModel):
    sdr_id: str
    report_date: str
    project_id: str
    project_name: str
    weather: str
    labor_count_own: int
    labor_count_subcontractor: int
    total_labor: int
    work_completed: str
    work_planned: str
    material_consumed: str
    delays_issues: str
    language: str
    photos: List[dict]
    reported_by: Optional[str]
    reported_by_name: Optional[str]
    status: str
    created_at: str
    submitted_at: Optional[str]
    synced_at: Optional[str]


@app.post("/api/v1/sdr", response_model=SDRResponse, status_code=201)
def create_sdr_endpoint(req: SDRCreateRequest):
    """Create a Daily Site Report (SDR).

    Implements US-2.1 Mobile SDR Form (GA, Must):
      - Mobile SDR form in English/Hindi
      - Labor count (own + subcontractor), work completed vs plan
      - Material consumed, delays/issues, photos
      - Synced to dashboard; visible to owner/PM
    """
    try:
        report_date = date.fromisoformat(req.report_date)
    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid report_date format (use YYYY-MM-DD)",
        )

    sdr = create_sdr(
        report_date=report_date,
        project_id=req.project_id,
        project_name=req.project_name,
        weather=req.weather,
        labor_count_own=req.labor_count_own,
        labor_count_subcontractor=req.labor_count_subcontractor,
        work_completed=req.work_completed,
        work_planned=req.work_planned,
        material_consumed=req.material_consumed,
        delays_issues=req.delays_issues,
        language=req.language,
        photos=req.photos,
        reported_by=req.reported_by,
        reported_by_name=req.reported_by_name,
    )
    sdr.submit()
    return SDRResponse(**sdr.to_dict())


@app.get("/api/v1/sdr/{sdr_id}", response_model=SDRResponse)
def get_sdr_endpoint(sdr_id: str):
    """Get an SDR by ID."""
    sdr = get_sdr(sdr_id)
    if not sdr:
        raise HTTPException(status_code=404, detail="SDR not found")
    return SDRResponse(**sdr.to_dict())


@app.get("/api/v1/sdr", response_model=List[SDRResponse])
def list_sdrs_endpoint(
    project_id: Optional[str] = None,
    from_date: Optional[str] = None,
    to_date: Optional[str] = None,
    language: Optional[str] = None,
):
    """List SDRs with optional project/date/language filtering."""
    f_date = date.fromisoformat(from_date) if from_date else None
    t_date = date.fromisoformat(to_date) if to_date else None
    sdrs = list_sdrs(
        project_id=project_id,
        from_date=f_date,
        to_date=t_date,
        language=language,
    )
    return [SDRResponse(**s.to_dict()) for s in sdrs]


@app.post("/api/v1/sdr/{sdr_id}/photos")
def upload_sdr_photo(
    sdr_id: str, filename: str, caption: Optional[str] = None
):
    """Upload a photo attachment to an SDR."""
    sdr = get_sdr(sdr_id)
    if not sdr:
        raise HTTPException(status_code=404, detail="SDR not found")

    # Photo data would come from multipart upload; here we accept a placeholder
    photo_record = save_sdr_photo(
        sdr_id=sdr_id,
        photo_filename=filename,
        photo_data=b"",
        caption=caption,
    )
    return photo_record


@app.post("/api/v1/sdr/{sdr_id}/submit-offline", response_model=SDRResponse)
def submit_offline_sdr_endpoint(sdr_id: str):
    """Submit an SDR while offline (queued for sync).

    Implements US-2.2 Offline Capture & Sync (GA, Must):
      - SDR form works offline (cached locally)
      - Submitted offline SDRs queued for sync
      - Sync status tracked (Pending/Synced/Failed)
    """
    sdr = get_sdr(sdr_id)
    if not sdr:
        raise HTTPException(status_code=404, detail="SDR not found")
    sdr.submit_offline()
    return SDRResponse(**sdr.to_dict())


@app.post("/api/v1/sdr/{sdr_id}/sync", response_model=SDRResponse)
def sync_sdr_endpoint(sdr_id: str):
    """Sync an offline SDR to the server."""
    try:
        sdr = sync_sdr(sdr_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    return SDRResponse(**sdr.to_dict())


@app.post("/api/v1/sdr/{sdr_id}/retry-sync", response_model=SDRResponse)
def retry_sdr_sync_endpoint(sdr_id: str):
    """Retry sync for a failed SDR."""
    try:
        sdr = retry_sdr_sync(sdr_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    return SDRResponse(**sdr.to_dict())


@app.post("/api/v1/sdr/{sdr_id}/mark-sync-failed", response_model=SDRResponse)
def mark_sdr_sync_failed_endpoint(sdr_id: str, error_message: str):
    """Mark SDR sync as failed."""
    try:
        sdr = mark_sdr_sync_failed(sdr_id, error_message)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    return SDRResponse(**sdr.to_dict())


@app.get("/api/v1/sdr/pending-sync", response_model=List[SDRResponse])
def list_pending_sync_sdrs_endpoint():
    """List all SDRs pending sync (offline submissions)."""
    sdrs = list_pending_sync_sdrs()
    return [SDRResponse(**s.to_dict()) for s in sdrs]


@app.get("/api/v1/sdr/failed-sync", response_model=List[SDRResponse])
def list_failed_sync_sdrs_endpoint():
    """List all SDRs with failed sync."""
    sdrs = list_failed_sync_sdrs()
    return [SDRResponse(**s.to_dict()) for s in sdrs]


@app.get("/api/v1/sdr/sync-summary", response_model=dict)
def get_sync_status_summary_endpoint():
    """Get sync status summary for dashboard."""
    return get_sync_status_summary()


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", "8000")))
