// ============================================================================
// MyConstructionManager - GST Invoice Generation UI (US-1.1 - GA, Must)
// ============================================================================
// PLACEHOLDER COMPONENT - Replace with full implementation
// To replace with UI UX Pro Max guidance:
//   npm install ui-ux-pro-max-cli
//   uipro init --ai claude --stack react --domain construction-saas
//   uipro analyze "GST invoice creation form" --domain product --stack react
// Placeholder components below marked with TODO: replace with actual implementation

import React, { useState, useCallback } from 'react';

interface GSTInvoiceLineItem {
  id: string;
  description: string;
  hsnSac: string;
  quantity: number;
  unit: string;
  rate: number;
  amount: number;
}

export interface GSTInvoiceFormData {
  invoiceNumber: string;
  invoiceDate: string;
  clientGstin: string;
  vendorGstin: string;
  companyStateCode: string;
  items: GSTInvoiceLineItem[];
  gstRatePercent: number;
  placeOfSupplyStateCode?: string;
  reverseCharge: boolean;
  linkedProject?: string;
  linkedMilestone?: string;
  linkedPo?: string;
  linkedChangeOrder?: string;
}

export const GST_RATE_OPTIONS = [
  { value: 5, label: '5% - Affordable Housing' },
  { value: 12, label: '12% - Other Construction' },
  { value: 18, label: '18% - Works Contract' },
] as const;

export const GST_STATE_CODES = [
  { code: '01', name: 'Jammu and Kashmir' },
  { code: '07', name: 'Delhi' },
  { code: '09', name: 'Uttar Pradesh' },
  { code: '27', name: 'Maharashtra' },
  { code: '29', name: 'Karnataka' },
  { code: '33', name: 'Tamil Nadu' },
] as const;

const initialItem: GSTInvoiceLineItem = {
  id: crypto.randomUUID(),
  description: '',
  hsnSac: '',
  quantity: 1,
  unit: 'pieces',
  rate: 0,
  amount: 0,
};

export default function GSTInvoiceForm() {
  const [formData, setFormData] = useState<GSTInvoiceFormData>({
    invoiceNumber: '',
    invoiceDate: new Date().toISOString().split('T')[0],
    clientGstin: '',
    vendorGstin: '',
    companyStateCode: '27',
    items: [initialItem],
    gstRatePercent: 12,
    placeOfSupplyStateCode: '',
    reverseCharge: false,
  });

  const [submitting, setSubmitting] = useState(false);
  const [generatedPdfUrl, setGeneratedPdfUrl] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!formData.invoiceNumber.trim()) errors.invoiceNumber = 'Invoice number is required';
    if (!formData.clientGstin.trim()) errors.clientGstin = 'GSTIN is required';
    if (formData.clientGstin && !/^[0-9]{2}[A-Z0-9]{13}[A-Z0-9]$/.test(formData.clientGstin.toUpperCase())) {
      errors.clientGstin = 'Invalid GSTIN format';
    }
    if (formData.items.some(i => !i.description.trim() || i.quantity <= 0 || i.rate <= 0)) {
      errors.items = 'All items must have valid description, quantity, and rate';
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setSubmitting(true);
    // TODO: Call POST /api/v1/invoices API endpoint
    // const response = await fetch('[API_ENDPOINT]/api/v1/invoices', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(formData),
    // });
    setSubmitting(false);
    setGeneratedPdfUrl(`/api/v1/invoices/${formData.invoiceNumber}/pdf`);
  };

  const totals = computeTotals();

  return (
    <div style={{ padding: '2rem', fontFamily: 'system-ui, sans-serif' }}>
      <h1>GST Invoice Generation</h1>
      <p>US-1.1 - GST Invoice Generation from Project Work (GA, Must)</p>

      <form onSubmit={handleSubmit} style={{ maxWidth: '900px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label>Invoice Number</label>
            <input
              type="text"
              value={formData.invoiceNumber}
              onChange={(e) => setFormData({...formData, invoiceNumber: e.target.value})}
              required
            />
            {validationErrors.invoiceNumber && <span style={{color: 'red', fontSize: '0.875rem'}}>{validationErrors.invoiceNumber}</span>}
          </div>
          <div>
            <label>Invoice Date</label>
            <input
              type="date"
              value={formData.invoiceDate}
              onChange={(e) => setFormData({...formData, invoiceDate: e.target.value})}
              required
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label>Client GSTIN</label>
            <input
              type="text"
              placeholder="27AAAPL1234C1Z2"
              value={formData.clientGstin.toUpperCase()}
              onChange={(e) => setFormData({...formData, clientGstin: e.target.value.toUpperCase()})}
              required
            />
            {validationErrors.clientGstin && <span style={{color: 'red', fontSize: '0.875rem'}}>{validationErrors.clientGstin}</span>}
          </div>
          <div>
            <label>Vendor GSTIN</label>
            <input
              type="text"
              placeholder="27AAAPL1234C1Z2"
              value={formData.vendorGstin.toUpperCase()}
              onChange={(e) => setFormData({...formData, vendorGstin: e.target.value.toUpperCase()})}
              required
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label>Company State Code</label>
            <select
              value={formData.companyStateCode}
              onChange={(e) => setFormData({...formData, companyStateCode: e.target.value})}
            >
              {GST_STATE_CODES.map(s => (
                <option key={s.code} value={s.code}>{s.code} - {s.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label>Place of Supply State (optional)</label>
            <select
              value={formData.placeOfSupplyStateCode || ''}
              onChange={(e) => setFormData({...formData, placeOfSupplyStateCode: e.target.value || undefined})}
            >
              <option value="">Same as company state</option>
              {GST_STATE_CODES.map(s => (
                <option key={s.code} value={s.code}>{s.code} - {s.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label>Items</label>
          {formData.items.map((item, idx) => (
            <div key={item.id} style={{ display: 'flex', gap: '0.5rem', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <input
                type="text"
                placeholder="Description"
                value={item.description}
                onChange={(e) => {
                  const items = [...formData.items];
                  items[idx].description = e.target.value;
                  items[idx].amount = items[idx].quantity * items[idx].rate;
                  setFormData({...formData, items});
                }}
              />
              <input
                type="text"
                placeholder="HSN/SAC"
                value={item.hsnSac}
                onChange={(e) => {
                  const items = [...formData.items];
                  items[idx].hsnSac = e.target.value;
                  setFormData({...formData, items});
                }}
              />
              <input
                type="number"
                placeholder="Qty"
                value={item.quantity}
                onChange={(e) => {
                  const items = [...formData.items];
                  items[idx].quantity = parseFloat(e.target.value) || 0;
                  items[idx].amount = items[idx].quantity * items[idx].rate;
                  setFormData({...formData, items});
                }}
              />
              <input
                type="text"
                placeholder="Unit"
                value={item.unit}
                onChange={(e) => {
                  const items = [...formData.items];
                  items[idx].unit = e.target.value;
                  setFormData({...formData, items});
                }}
              />
              <input
                type="number"
                placeholder="Rate (₹)"
                value={item.rate}
                onChange={(e) => {
                  const items = [...formData.items];
                  items[idx].rate = parseFloat(e.target.value) || 0;
                  items[idx].amount = items[idx].quantity * items[idx].rate;
                  setFormData({...formData, items});
                }}
              />
              <button type="button" onClick={() => {
                const items = [...formData.items];
                items.splice(idx, 1);
                setFormData({...formData, items});
              }} style={{ color: 'red', background: 'none', border: 'none', cursor: 'pointer' }}>×</button>
            </div>
          ))}
          <button type="button" onClick={() => {
            const items = [...formData.items, { ...initialItem, id: crypto.randomUUID() }];
            setFormData({...formData, items});
          }} style={{ marginTop: '0.5rem', background: '#e7f3fe', border: '1px solid #b8daff', color: '#004085', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer' }}>
            + Add Item
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label>GST Rate (%)</label>
            <select
              value={formData.gstRatePercent}
              onChange={(e) => setFormData({...formData, gstRatePercent: parseFloat(e.target.value)})}
            >
              {GST_RATE_OPTIONS.map(r => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label>Reverse Charge</label>
            <input
              type="checkbox"
              checked={formData.reverseCharge}
              onChange={(e) => setFormData({...formData, reverseCharge: e.target.checked})}
            />
          </div>
        </div>

        <div style={{ background: '#f8f9fa', padding: '1rem', borderRadius: '4px', marginBottom: '1rem' }}>
          <h4>Tax Summary</td>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            <div><span>Subtotal:</span> <span style={{ float: 'right' }}>{totals.subtotal.toFixed(2)}</span></div>
            <div><span>CGST:</span> <span style={{ float: 'right' }}>{totals.cgst.toFixed(2)}</span></div>
            <div><span>SGST:</span> <span style={{ float: 'right' }}>{totals.sgst.toFixed(2)}</span></div>
            <div><span>IGST:</span> <span style={{ float: 'right' }}>{totals.igst.toFixed(2)}</span></div>
            <div style={{ fontWeight: 'bold', borderTop: '1px solid #ddd', paddingTop: '0.5rem' }}>
              <span>Total:</span> <span style={{ float: 'right' }}>{totals.total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <button type="submit" disabled={submitting} style={{ padding: '12px 24px', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: submitting ? 'not-allowed' : 'pointer', fontSize: '16px' }}>
          {submitting ? 'Generating...' : 'Generate GST Invoice & Download PDF'}
        </button>
      </form>

      {generatedPdfUrl && (
        <div style={{ marginTop: '2rem' }}>
          <h3>Generated Invoice</h3>
          <a href={generatedPdfUrl} download target="_blank" style={{ padding: '10px 20px', background: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', textDecoration: 'none' }}>
            Download PDF Invoice
          </a>
        </div>
      )}
    </div>
  );
}