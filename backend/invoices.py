"""GST-Compliant Invoice Generation (US-1.1 — GA, Must).

Supports invoice creation linked to projects/milestones/POs/change orders,
GST tax calculation (CGST/SGST for intra-state, IGST for inter-state),
and GST-compliant PDF generation.
"""

from datetime import date, datetime
from enum import Enum
from typing import List, Optional

from gstin import state_code_from_gstin

try:
    from reportlab.lib import colors
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
    from reportlab.lib.units import mm
    from reportlab.platypus import (
        Paragraph,
        Spacer,
        Table,
        TableStyle,
        SimpleDocTemplate,
    )
    HAS_REPORTLAB = True
except ImportError:
    HAS_REPORTLAB = False


class InvoiceStatus(str, Enum):
    DRAFT = "Draft"
    SENT = "Sent"
    PAID = "Paid"
    OVERDUE = "Overdue"
    CANCELLED = "Cancelled"


class GSTRateType(str, Enum):
    AFFORDABLE_HOUSING = "5%"
    OTHER_CONSTRUCTION = "12%"
    WORKS_CONTRACT = "18%"


# State code to state name mapping (India GST)
STATE_CODES = {
    "01": "Jammu and Kashmir",
    "02": "Himachal Pradesh",
    "03": "Punjab",
    "04": "Chandigarh",
    "05": "Uttarakhand",
    "06": "Haryana",
    "07": "Delhi",
    "08": "Rajasthan",
    "09": "Uttar Pradesh",
    "10": "Bihar",
    "11": "Sikkim",
    "12": "Arunachal Pradesh",
    "13": "Nagaland",
    "14": "Manipur",
    "15": "Mizoram",
    "16": "Tripura",
    "17": "Meghalaya",
    "18": "Assam",
    "19": "West Bengal",
    "20": "Jharkhand",
    "21": "Odisha",
    "22": "Chhattisgarh",
    "23": "Madhya Pradesh",
    "24": "Gujarat",
    "25": "Daman and Diu",
    "26": "Dadra and Nagar Haveli",
    "27": "Maharashtra",
    "28": "Andhra Pradesh",
    "29": "Karnataka",
    "30": "Goa",
    "31": "Lakshadweep",
    "32": "Kerala",
    "33": "Tamil Nadu",
    "34": "Puducherry",
    "35": "Andaman and Nicobar Islands",
    "36": "Telangana",
    "37": "Andhra Pradesh (Reserved)",
    "38": "Ladakh",
}


class LineItem:
    def __init__(
        self,
        description: str,
        hsn_sac: str,
        quantity: float,
        unit: str,
        rate: float,
    ):
        self.description = description
        self.hsn_sac = hsn_sac
        self.quantity = quantity
        self.unit = unit
        self.rate = rate
        self.amount = round(quantity * rate, 2)


class Invoice:
    def __init__(
        self,
        invoice_number: str,
        invoice_date: date,
        client_gstin: str,
        vendor_gstin: str,
        company_state_code: str,
        items: List[LineItem],
        gst_rate_percent: float,
        place_of_supply_state_code: Optional[str] = None,
        reverse_charge: bool = False,
        linked_project: Optional[str] = None,
        linked_milestone: Optional[str] = None,
        linked_po: Optional[str] = None,
        linked_change_order: Optional[str] = None,
    ):
        self.invoice_number = invoice_number
        self.invoice_date = invoice_date
        self.client_gstin = client_gstin.upper()
        self.vendor_gstin = vendor_gstin.upper()
        self.company_state_code = company_state_code.upper()
        self.items = items
        self.gst_rate_percent = gst_rate_percent
        self.place_of_supply_state_code = (
            place_of_supply_state_code.upper()
            if place_of_supply_state_code
            else None
        )
        self.reverse_charge = reverse_charge
        self.linked_project = linked_project
        self.linked_milestone = linked_milestone
        self.linked_po = linked_po
        self.linked_change_order = linked_change_order
        self.status = InvoiceStatus.DRAFT
        self.created_at = datetime.now()
        self.subtotal = round(sum(i.amount for i in items), 2)
        self.cgst = 0.0
        self.sgst = 0.0
        self.igst = 0.0
        self.taxable_value = self.subtotal
        self.total = self.subtotal
        self._calculate_tax()

    def _calculate_tax(self):
        """Calculate CGST/SGST (intra-state) or IGST (inter-state)."""
        if self.reverse_charge:
            self.cgst = 0.0
            self.sgst = 0.0
            self.igst = 0.0
            self.total = self.subtotal
            return

        client_state = state_code_from_gstin(self.client_gstin)
        is_interstate = client_state != self.company_state_code

        rate = self.gst_rate_percent / 100.0
        tax_amount = round(self.subtotal * rate, 2)

        if is_interstate:
            self.igst = tax_amount
            self.cgst = 0.0
            self.sgst = 0.0
        else:
            self.cgst = round(tax_amount / 2, 2)
            self.sgst = round(tax_amount / 2, 2)
            self.igst = 0.0

        # Adjust for rounding
        total_tax = self.cgst + self.sgst + self.igst
        self.total = round(self.subtotal + total_tax, 2)

    def to_dict(self):
        return {
            "invoice_number": self.invoice_number,
            "invoice_date": self.invoice_date.isoformat(),
            "client_gstin": self.client_gstin,
            "vendor_gstin": self.vendor_gstin,
            "company_state_code": self.company_state_code,
            "place_of_supply_state_code": self.place_of_supply_state_code,
            "items": [
                {
                    "description": i.description,
                    "hsn_sac": i.hsn_sac,
                    "quantity": i.quantity,
                    "unit": i.unit,
                    "rate": i.rate,
                    "amount": i.amount,
                }
                for i in self.items
            ],
            "gst_rate_percent": self.gst_rate_percent,
            "reverse_charge": self.reverse_charge,
            "linked_project": self.linked_project,
            "linked_milestone": self.linked_milestone,
            "linked_po": self.linked_po,
            "linked_change_order": self.linked_change_order,
            "status": self.status.value,
            "subtotal": self.subtotal,
            "cgst": self.cgst,
            "sgst": self.sgst,
            "igst": self.igst,
            "taxable_value": self.taxable_value,
            "total": self.total,
            "created_at": self.created_at.isoformat(),
        }


def generate_invoice_pdf(invoice: Invoice, output_path: str) -> str:
    """Generate a GST-compliant PDF invoice."""
    if not HAS_REPORTLAB:
        raise ImportError(
            "reportlab is required for PDF generation (requires Python 3.10+)"
        )
    doc = SimpleDocTemplate(
        output_path,
        pagesize=A4,
        leftMargin=15 * mm,
        rightMargin=15 * mm,
        topMargin=15 * mm,
        bottomMargin=15 * mm,
        title=f"Invoice {invoice.invoice_number}",
        author="MyConstructionManager",
    )

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "InvoiceTitle",
        parent=styles["Title"],
        fontSize=18,
        alignment=1,  # center
        spaceAfter=6,
    )
    subtitle_style = ParagraphStyle(
        "Subtitle",
        parent=styles["Normal"],
        fontSize=10,
        alignment=1,
        spaceAfter=12,
    )
    heading_style = ParagraphStyle(
        "Heading",
        parent=styles["Heading2"],
        fontSize=11,
        spaceBefore=10,
        spaceAfter=4,
    )
    normal_style = styles["Normal"]

    story = []

    # Header
    story.append(Paragraph("MYCONSTRUCTIONMANAGER", title_style))
    subtitle = "Construction Management Dashboard — India"
    story.append(Paragraph(subtitle, subtitle_style))
    story.append(Spacer(1, 6))

    # Invoice meta table
    client_state = state_code_from_gstin(invoice.client_gstin)
    client_state_name = STATE_CODES.get(client_state, "Unknown")
    company_state_name = STATE_CODES.get(invoice.company_state_code, "Unknown")
    is_interstate = client_state != invoice.company_state_code

    meta_data = [
        ["Invoice No:", invoice.invoice_number, "Date:",
         invoice.invoice_date.strftime("%d-%m-%Y")],
        ["Status:", invoice.status.value,
         "Place of Supply:", client_state_name],
        ["Client GSTIN:", invoice.client_gstin,
         "Vendor GSTIN:", invoice.vendor_gstin],
        ["Company State:", company_state_name,
         "Client State:", client_state_name],
        ["Reverse Charge:",
         "Yes" if invoice.reverse_charge else "No",
         "GST Rate:", f"{invoice.gst_rate_percent}%"],
    ]
    meta_table = Table(
        meta_data,
        colWidths=[32 * mm, 42 * mm, 32 * mm, 44 * mm],
    )
    meta_table.setStyle(
        TableStyle(
            [
                ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
                ("FONTNAME", (2, 0), (2, -1), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 8.5),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
                ("BACKGROUND", (0, 0), (0, -1), colors.whitesmoke),
                ("BACKGROUND", (2, 0), (2, -1), colors.whitesmoke),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("TOPPADDING", (0, 0), (-1, -1), 3),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
            ]
        )
    )
    story.append(meta_table)
    story.append(Spacer(1, 10))

    # Line items table
    story.append(Paragraph("Line Items", heading_style))
    item_data = [
        ["S.No", "Description", "HSN/SAC", "Qty", "Unit",
         "Rate (₹)", "Amount (₹)"]
    ]
    for idx, item in enumerate(invoice.items, start=1):
        item_data.append(
            [
                str(idx),
                item.description,
                item.hsn_sac,
                str(item.quantity),
                item.unit,
                f"{item.rate:.2f}",
                f"{item.amount:.2f}",
            ]
        )
    item_data.append(
        ["", "", "", "", "Subtotal", "", f"{invoice.subtotal:.2f}"]
    )
    item_table = Table(
        item_data,
        colWidths=[
            10 * mm, 45 * mm, 20 * mm, 12 * mm,
            15 * mm, 20 * mm, 20 * mm,
        ],
        repeatRows=1,
    )
    item_table.setStyle(
        TableStyle(
            [
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 8),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
                ("BACKGROUND", (0, 0), (-1, 0), colors.whitesmoke),
                ("ALIGN", (3, 0), (-1, -1), "RIGHT"),
                ("ALIGN", (0, 0), (0, -1), "CENTER"),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("TOPPADDING", (0, 0), (-1, -1), 3),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
                ("FONTNAME", (0, -1), (-1, -1), "Helvetica-Bold"),
                ("BACKGROUND", (0, -1), (-1, -1), colors.whitesmoke),
            ]
        )
    )
    story.append(item_table)
    story.append(Spacer(1, 10))

    # Tax summary table
    story.append(Paragraph("Tax Summary", heading_style))
    tax_label = (
        "IGST (Inter-State)"
        if is_interstate
        else "CGST + SGST (Intra-State)"
    )
    tax_data = [
        ["Taxable Value", f"₹{invoice.taxable_value:.2f}"],
        [
            f"GST @ {invoice.gst_rate_percent}% ({tax_label})",
            f"₹{invoice.cgst + invoice.sgst + invoice.igst:.2f}",
        ],
        ["CGST", f"₹{invoice.cgst:.2f}"],
        ["SGST", f"₹{invoice.sgst:.2f}"],
        ["IGST", f"₹{invoice.igst:.2f}"],
        ["Total Amount", f"₹{invoice.total:.2f}"],
    ]
    tax_table = Table(tax_data, colWidths=[100 * mm, 40 * mm])
    tax_table.setStyle(
        TableStyle(
            [
                ("FONTNAME", (0, 0), (0, -2), "Helvetica"),
                ("FONTNAME", (0, -1), (-1, -1), "Helvetica-Bold"),
                ("FONTNAME", (1, 0), (1, -2), "Helvetica"),
                ("FONTNAME", (1, -1), (1, -1), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 9),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
                ("ALIGN", (1, 0), (1, -1), "RIGHT"),
                ("BACKGROUND", (0, -1), (-1, -1), colors.whitesmoke),
                ("TOPPADDING", (0, 0), (-1, -1), 3),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
            ]
        )
    )
    story.append(tax_table)
    story.append(Spacer(1, 14))

    # Footer
    footer_lines = [
        "This is a GST-compliant invoice generated by MyConstructionManager.",
        "HSN/SAC codes as per GST regulations.",
        "Place of supply determines CGST/SGST (intra-state)",
        "or IGST (inter-state) applicability.",
    ]
    story.append(Paragraph(" ".join(footer_lines), normal_style))

    doc.build(story)
    return output_path


def suggest_gst_rate(contract_type: str) -> float:
    """Auto-suggest GST rate based on contract type.

    Returns GST rate percentage:
    - 5% for affordable housing
    - 12% for other construction
    - 18% for works contract
    """
    mapping = {
        "affordable_housing": 5.0,
        "other_construction": 12.0,
        "works_contract": 18.0,
    }
    return mapping.get(contract_type.lower(), 12.0)
