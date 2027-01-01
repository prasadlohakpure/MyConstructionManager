import React, { useState } from "react";

export default function UPIPayments() {
  const [invoiceId, setInvoiceId] = useState("");
  const [amount, setAmount] = useState("");
  const [upiId, setUpiId] = useState("");
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = (e) => {
    e.preventDefault();
    if (!invoiceId || !amount) return;
    setCopied(false);
    setPaymentStatus({
      status: "pending",
      invoiceId,
      amount: parseFloat(amount),
      upiId: upiId || "merchant@upi",
      upiLink: `upi://pay?pa=${upiId || "merchant@upi"}&pn=MyConstructionManager&am=${amount}&cu=INR`,
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 style={{ fontFamily: "var(--mcm-font-display)", fontSize: "1.5rem", fontWeight: 800, margin: 0 }}>
            UPI Payments
          </h2>
          <p style={{ margin: "2px 0 0", fontSize: "0.86rem", color: "var(--mcm-text-muted)" }}>
            US-6.3 — UPI Payment Links / QR (GA, Must)
          </p>
        </div>
        <button
          type="button"
          className="mcm-btn mcm-btn-secondary mcm-btn-sm"
          onClick={() => {
            setInvoiceId("");
            setAmount("");
            setUpiId("");
            setPaymentStatus(null);
          }}
        >
          New Payment
        </button>
      </div>

      <div className="mcm-card">
        <form onSubmit={handleGenerate} className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
          <div className="mcm-field" style={{ marginBottom: 0 }}>
            <label className="mcm-label" htmlFor="invoice-id">Invoice ID</label>
            <input
              id="invoice-id"
              type="text"
              className="mcm-input mcm-mono"
              placeholder="INV-2026-001"
              value={invoiceId}
              onChange={(e) => setInvoiceId(e.target.value)}
              required
            />
          </div>
          <div className="mcm-field" style={{ marginBottom: 0 }}>
            <label className="mcm-label" htmlFor="amount">Amount (₹)</label>
            <input
              id="amount"
              type="number"
              className="mcm-input mcm-currency"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>
          <div className="mcm-field" style={{ marginBottom: 0 }}>
            <label className="mcm-label" htmlFor="upi-id">UPI ID (optional)</label>
            <input
              id="upi-id"
              type="text"
              className="mcm-input mcm-mono"
              placeholder="merchant@upi"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
            />
          </div>
          <button type="submit" className="mcm-btn mcm-btn-primary">
            Generate Payment Link
          </button>
        </form>
      </div>

      {paymentStatus && (
        <div className="space-y-4">
          <div className="mcm-upi-card justify-between flex-wrap">
            <div>
              <div className="mcm-kpi-label">UPI Payment Link Ready</div>
              <div
                className="mcm-currency"
                style={{
                  fontFamily: "var(--mcm-font-display)",
                  fontSize: "1.6rem",
                  fontWeight: 800,
                  marginTop: 4,
                }}
              >
                ₹{paymentStatus.amount.toLocaleString("en-IN")}
              </div>
              <div className="mcm-mono" style={{ fontSize: "0.82rem", color: "var(--mcm-text-secondary)" }}>
                {paymentStatus.invoiceId} → {paymentStatus.upiId}
              </div>
            </div>
            <span className="mcm-badge mcm-badge--warning">● Payment Pending</span>
          </div>

          <div className="mcm-card space-y-3">
            <label className="mcm-label" htmlFor="upi-link">
              Deep Link URI (INR)
            </label>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                id="upi-link"
                type="text"
                className="mcm-input mcm-mono flex-1"
                value={paymentStatus.upiLink}
                readOnly
              />
              <button
                type="button"
                className="mcm-btn mcm-btn-navy"
                onClick={() => {
                  navigator.clipboard?.writeText(paymentStatus.upiLink);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
              >
                {copied ? "✓ Copied" : "Copy Link"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
