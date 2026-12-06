"""Tests for GST invoice generation (US-1.1 — GA, Must)."""

import os
import tempfile
from datetime import date

from gstin import compute_checksum
from invoices import (
    HAS_REPORTLAB,
    Invoice,
    InvoiceStatus,
    LineItem,
    suggest_gst_rate,
)

if HAS_REPORTLAB:
    from invoices import generate_invoice_pdf


def _valid_gstin(state_code: str = "27") -> str:
    """Generate a valid-format GSTIN for testing."""
    prefix = state_code + "AAAPL1234C1Z"
    chk = compute_checksum(prefix)
    return prefix + chk


def test_line_item_amount():
    item = LineItem(
        description="Cement", hsn_sac="2523",
        quantity=10, unit="bags", rate=400.0,
    )
    assert item.amount == 4000.0


def test_invoice_intra_state_cgst_sgst():
    gstin = _valid_gstin("27")  # Maharashtra
    company_state = "27"  # Same state = intra-state
    item = LineItem(
        description="Cement", hsn_sac="2523",
        quantity=10, unit="bags", rate=1000.0,
    )
    inv = Invoice(
        invoice_number="INV-001",
        invoice_date=date(2026, 1, 15),
        client_gstin=gstin,
        vendor_gstin=_valid_gstin("27"),
        company_state_code=company_state,
        items=[item],
        gst_rate_percent=12.0,
    )
    assert inv.subtotal == 10000.0
    # 12% GST split equally: CGST 6%, SGST 6%
    assert inv.cgst == 600.0
    assert inv.sgst == 600.0
    assert inv.igst == 0.0
    assert inv.total == 11200.0


def test_invoice_inter_state_igst():
    gstin = _valid_gstin("07")  # Delhi
    company_state = "27"  # Maharashtra = different state = inter-state
    item = LineItem(
        description="Steel", hsn_sac="7208",
        quantity=5, unit="tonnes", rate=50000.0,
    )
    inv = Invoice(
        invoice_number="INV-002",
        invoice_date=date(2026, 1, 15),
        client_gstin=gstin,
        vendor_gstin=_valid_gstin("27"),
        company_state_code=company_state,
        items=[item],
        gst_rate_percent=18.0,
    )
    assert inv.subtotal == 250000.0
    # 18% IGST
    assert inv.igst == 45000.0
    assert inv.cgst == 0.0
    assert inv.sgst == 0.0
    assert inv.total == 295000.0


def test_invoice_status_default_draft():
    gstin = _valid_gstin("27")
    item = LineItem(
        description="Bricks", hsn_sac="6901",
        quantity=1000, unit="pcs", rate=8.0,
    )
    inv = Invoice(
        invoice_number="INV-003",
        invoice_date=date(2026, 1, 15),
        client_gstin=gstin,
        vendor_gstin=_valid_gstin("27"),
        company_state_code="27",
        items=[item],
        gst_rate_percent=12.0,
    )
    assert inv.status == InvoiceStatus.DRAFT


def test_invoice_to_dict():
    gstin = _valid_gstin("27")
    item = LineItem(
        description="Sand", hsn_sac="2517",
        quantity=10, unit="cft", rate=60.0,
    )
    inv = Invoice(
        invoice_number="INV-004",
        invoice_date=date(2026, 2, 1),
        client_gstin=gstin,
        vendor_gstin=_valid_gstin("27"),
        company_state_code="27",
        items=[item],
        gst_rate_percent=5.0,
        linked_project="PROJ-101",
        linked_milestone="M-1",
    )
    d = inv.to_dict()
    assert d["invoice_number"] == "INV-004"
    assert d["subtotal"] == 600.0
    assert d["linked_project"] == "PROJ-101"
    assert d["linked_milestone"] == "M-1"


def test_suggest_gst_rate():
    assert suggest_gst_rate("affordable_housing") == 5.0
    assert suggest_gst_rate("other_construction") == 12.0
    assert suggest_gst_rate("works_contract") == 18.0
    assert suggest_gst_rate("unknown") == 12.0  # default


def test_generate_invoice_pdf():
    if not HAS_REPORTLAB:
        import pytest

        pytest.skip("reportlab not available on Python 3.9 (requires 3.10+)")

    gstin = _valid_gstin("27")
    item = LineItem(
        description="Cement", hsn_sac="2523",
        quantity=5, unit="bags", rate=400.0,
    )
    inv = Invoice(
        invoice_number="INV-PDF-001",
        invoice_date=date(2026, 1, 20),
        client_gstin=gstin,
        vendor_gstin=_valid_gstin("27"),
        company_state_code="27",
        items=[item],
        gst_rate_percent=12.0,
    )
    with tempfile.TemporaryDirectory() as tmpdir:
        pdf_path = os.path.join(tmpdir, "test_invoice.pdf")
        result = generate_invoice_pdf(inv, pdf_path)
        assert result == pdf_path
        assert os.path.exists(pdf_path)
        assert os.path.getsize(pdf_path) > 0
