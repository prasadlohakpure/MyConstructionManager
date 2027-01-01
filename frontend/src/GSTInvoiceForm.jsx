import React, { useState } from "react";

const GST_RATE_OPTIONS = [
  { value: 5, label: "5% — Affordable Housing" },
  { value: 12, label: "12% — Other Construction" },
  { value: 18, label: "18% — Works Contract" },
];

const GST_STATE_CODES = [
  { code: "01", name: "Jammu and Kashmir" },
  { code: "07", name: "Delhi" },
  { code: "09", name: "Uttar Pradesh" },
  { code: "27", name: "Maharashtra" },
  { code: "29", name: "Karnataka" },
  { code: "33", name: "Tamil Nadu" },
];

const createInitialItem = () => ({
  id: crypto.randomUUID(),
  description: "",
  hsnSac: "",
  quantity: 1,
  unit: "pieces",
  rate: 0,
  amount: 0,
});

export default function GSTInvoiceForm() {
  const [formData, setFormData] = useState({
    invoiceNumber: "",
    invoiceDate: new Date().toISOString().split("T")[0],
    clientGstin: "",
    vendorGstin: "",
    companyStateCode: "27",
    items: [createInitialItem()],
    gstRatePercent: 12,
    placeOfSupplyStateCode: "",
    reverseCharge: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [generatedPdfUrl, setGeneratedPdfUrl] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});

  const validateForm = () => {
    const errors = {};
    if (!formData.invoiceNumber.trim()) errors.invoiceNumber = "Invoice number is required";
    if (!formData.clientGstin.trim()) errors.clientGstin = "GSTIN is required";
    if (formData.clientGstin && !/^[0-9]{2}[A-Z0-9]{13}[A-Z0-9]$/.test(formData.clientGstin.toUpperCase())) {
      errors.clientGstin = "Invalid GSTIN format";
    }
    if (formData.items.some((i) => !i.description.trim() || i.quantity <= 0 || i.rate <= 0)) {
      errors.items = "All items must have valid description, quantity, and rate";
    }
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const computeTotals = () => {
    const subtotal = formData.items.reduce((sum, item) => sum + item.amount, 0);
    const rate = formData.gstRatePercent / 100;
    const taxAmount = subtotal * rate;
    return {
      subtotal,
      cgst: formData.reverseCharge ? 0 : taxAmount / 2,
      sgst: formData.reverseCharge ? 0 : taxAmount / 2,
      igst: formData.reverseCharge ? taxAmount : 0,
      total: subtotal + taxAmount,
    };
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setSubmitting(true);
    setGeneratedPdfUrl(`/api/v1/invoices/${formData.invoiceNumber}/pdf`);
    setTimeout(() => setSubmitting(false), 1200);
  };

  const totals = computeTotals();

  const addItem = () => {
    setFormData((prev) => ({
      ...prev,
      items: [...prev.items, createInitialItem()],
    }));
  };

  const removeItem = (idx) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== idx),
    }));
  };

  const updateItem = (idx, field, value) => {
    setFormData((prev) => {
      const items = [...prev.items];
      items[idx] = { ...items[idx], [field]: value };
      if (field === "quantity" || field === "rate") {
        items[idx].amount = items[idx].quantity * items[idx].rate;
      }
      return { ...prev, items };
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 style={{ fontFamily: "var(--mcm-font-display)", fontSize: "1.5rem", fontWeight: 800, margin: 0 }}>
            GST Invoice Generation
          </h2>
          <p style={{ margin: "2px 0 0", fontSize: "0.86rem", color: "var(--mcm-text-muted)" }}>
            US-1.1 — GST Invoice Generation from Project Work (GA, Must)
          </p>
        </div>
        <button
          type="button"
          className="mcm-btn mcm-btn-secondary mcm-btn-sm"
          onClick={() => {
            setGeneratedPdfUrl(null);
            setValidationErrors({});
          }}
        >
          New Invoice
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="mcm-card">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="mcm-field">
              <label className="mcm-label" htmlFor="invoice-number">Invoice Number</label>
              <input
                id="invoice-number"
                type="text"
                className={`mcm-input mcm-mono ${validationErrors.invoiceNumber ? "mcm-input--invalid" : ""}`}
                placeholder="INV-2026-001"
                value={formData.invoiceNumber}
                onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })}
                required
              />
              {validationErrors.invoiceNumber && (
                <p style={{ color: "var(--mcm-danger)", fontSize: "0.78rem", margin: 0 }}>
                  {validationErrors.invoiceNumber}
                </p>
              )}
            </div>

            <div className="mcm-field">
              <label className="mcm-label" htmlFor="invoice-date">Invoice Date</label>
              <input
                id="invoice-date"
                type="date"
                className="mcm-input mcm-mono"
                value={formData.invoiceDate}
                onChange={(e) => setFormData({ ...formData, invoiceDate: e.target.value })}
                required
              />
            </div>

            <div className="mcm-field">
              <label className="mcm-label" htmlFor="client-gstin">Client GSTIN</label>
              <input
                id="client-gstin"
                type="text"
                className={`mcm-input mcm-gstin ${validationErrors.clientGstin ? "mcm-input--invalid" : ""}`}
                placeholder="27AAAPL1234C1Z2"
                value={formData.clientGstin.toUpperCase()}
                onChange={(e) => setFormData({ ...formData, clientGstin: e.target.value.toUpperCase() })}
                required
              />
              {validationErrors.clientGstin && (
                <p style={{ color: "var(--mcm-danger)", fontSize: "0.78rem", margin: 0 }}>
                  {validationErrors.clientGstin}
                </p>
              )}
            </div>

            <div className="mcm-field">
              <label className="mcm-label" htmlFor="vendor-gstin">Vendor GSTIN</label>
              <input
                id="vendor-gstin"
                type="text"
                className="mcm-input mcm-gstin"
                placeholder="27AAAPL1234C1Z2"
                value={formData.vendorGstin.toUpperCase()}
                onChange={(e) => setFormData({ ...formData, vendorGstin: e.target.value.toUpperCase() })}
                required
              />
            </div>

            <div className="mcm-field" style={{ marginBottom: 0 }}>
              <label className="mcm-label" htmlFor="company-state-code">Company State Code</label>
              <select
                id="company-state-code"
                className="mcm-select"
                value={formData.companyStateCode}
                onChange={(e) => setFormData({ ...formData, companyStateCode: e.target.value })}
              >
                {GST_STATE_CODES.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.code} - {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="mcm-field" style={{ marginBottom: 0 }}>
              <label className="mcm-label" htmlFor="place-of-supply">Place of Supply State (optional)</label>
              <select
                id="place-of-supply"
                className="mcm-select"
                value={formData.placeOfSupplyStateCode || ""}
                onChange={(e) => setFormData({ ...formData, placeOfSupplyStateCode: e.target.value || undefined })}
              >
                <option value="">Same as company state</option>
                {GST_STATE_CODES.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.code} - {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Line Items */}
        <div className="mcm-card space-y-4">
          <div className="flex items-center justify-between">
            <h3 style={{ fontFamily: "var(--mcm-font-display)", fontWeight: 700, fontSize: "1.05rem", margin: 0 }}>
              Line Items
            </h3>
            <button type="button" className="mcm-btn mcm-btn-secondary mcm-btn-sm" onClick={addItem}>
              + Add Item
            </button>
          </div>

          {validationErrors.items && (
            <p style={{ color: "var(--mcm-danger)", fontSize: "0.82rem", margin: 0 }}>
              {validationErrors.items}
            </p>
          )}

          {formData.items.map((item, idx) => (
            <div
              key={item.id}
              className="grid grid-cols-1 sm:grid-cols-[1fr_90px_80px_90px_110px_auto] gap-3 items-end pb-3"
              style={{ borderBottom: "1px solid var(--mcm-border-subtle)" }}
            >
              <div>
                <label className="mcm-label">Description</label>
                <input
                  type="text"
                  className="mcm-input"
                  placeholder="Material or service"
                  value={item.description}
                  onChange={(e) => updateItem(idx, "description", e.target.value)}
                />
              </div>
              <div>
                <label className="mcm-label">HSN/SAC</label>
                <input
                  type="text"
                  className="mcm-input mcm-mono"
                  placeholder="9954"
                  value={item.hsnSac}
                  onChange={(e) => updateItem(idx, "hsnSac", e.target.value)}
                />
              </div>
              <div>
                <label className="mcm-label">Qty</label>
                <input
                  type="number"
                  className="mcm-input mcm-currency"
                  value={item.quantity}
                  onChange={(e) => updateItem(idx, "quantity", parseFloat(e.target.value) || 0)}
                />
              </div>
              <div>
                <label className="mcm-label">Unit</label>
                <input
                  type="text"
                  className="mcm-input"
                  value={item.unit}
                  onChange={(e) => updateItem(idx, "unit", e.target.value)}
                />
              </div>
              <div>
                <label className="mcm-label">Rate (₹)</label>
                <input
                  type="number"
                  className="mcm-input mcm-currency"
                  value={item.rate}
                  onChange={(e) => updateItem(idx, "rate", parseFloat(e.target.value) || 0)}
                />
              </div>
              <button
                type="button"
                onClick={() => removeItem(idx)}
                className="mcm-btn mcm-btn-secondary mcm-btn-sm"
                style={{ color: "var(--mcm-danger)", minHeight: "var(--mcm-tap-target)" }}
                aria-label="Remove item"
              >
                ×
              </button>
            </div>
          ))}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center pt-2">
            <div className="mcm-field" style={{ marginBottom: 0 }}>
              <label className="mcm-label" htmlFor="gst-rate">GST Rate (%)</label>
              <select
                id="gst-rate"
                className="mcm-select"
                value={formData.gstRatePercent}
                onChange={(e) => setFormData({ ...formData, gstRatePercent: parseFloat(e.target.value) })}
              >
                {GST_RATE_OPTIONS.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <label
              htmlFor="reverse-charge"
              className="flex items-center gap-3 cursor-pointer"
              style={{ minHeight: "var(--mcm-tap-target)", fontWeight: 600, fontSize: "0.9rem" }}
            >
              <input
                id="reverse-charge"
                type="checkbox"
                checked={formData.reverseCharge}
                onChange={(e) => setFormData({ ...formData, reverseCharge: e.target.checked })}
                style={{ width: 18, height: 18, accentColor: "var(--mcm-amber-600)" }}
              />
              Reverse Charge (IGST)
            </label>
          </div>
        </div>

        {/* Receipt-Style Tax Sheet */}
        <div className="mcm-tax-sheet">
          <div className="flex items-center justify-between mb-2">
            <h4 style={{ fontFamily: "var(--mcm-font-display)", fontWeight: 700, fontSize: "1rem", margin: 0 }}>
              GST Tax Summary
            </h4>
            <span className="mcm-badge mcm-badge--info mcm-mono">{formData.gstRatePercent}% Slab</span>
          </div>
          <div className="mcm-tax-row">
            <span>Subtotal</span>
            <span className="mcm-currency">₹{totals.subtotal.toFixed(2)}</span>
          </div>
          <div className="mcm-tax-row">
            <span>CGST</span>
            <span className="mcm-currency">₹{totals.cgst.toFixed(2)}</span>
          </div>
          <div className="mcm-tax-row">
            <span>SGST</span>
            <span className="mcm-currency">₹{totals.sgst.toFixed(2)}</span>
          </div>
          <div className="mcm-tax-row">
            <span>IGST</span>
            <span className="mcm-currency">₹{totals.igst.toFixed(2)}</span>
          </div>
          <div className="mcm-tax-total">
            <span>Grand Total</span>
            <span className="mcm-currency">₹{totals.total.toFixed(2)}</span>
          </div>
        </div>

        <button type="submit" disabled={submitting} className="mcm-btn mcm-btn-primary w-full">
          {submitting ? "Generating Invoice PDF..." : "Generate GST Invoice & Download PDF"}
        </button>

        {generatedPdfUrl && (
          <div className="mcm-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="mcm-badge mcm-badge--success">✓ Invoice Ready</div>
              <p className="mcm-mono" style={{ margin: "6px 0 0", fontSize: "0.84rem", color: "var(--mcm-text-secondary)" }}>
                {generatedPdfUrl}
              </p>
            </div>
            <a href={generatedPdfUrl} download target="_blank" rel="noreferrer" className="mcm-btn mcm-btn-navy">
              Download PDF Invoice
            </a>
          </div>
        )}
      </form>
    </div>
  );
}
