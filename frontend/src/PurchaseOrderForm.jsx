// ============================================================================
// MyConstructionManager - Purchase Order Creation UI (US-4.1 - GA, Should)
// ============================================================================
// PLACEHOLDERS TO REPLACE:
// - [API_ENDPOINT] - Replace with actual API base URL
// - [VENDOR_API] - Replace with vendor management API endpoint
// - [PROJECT_API] - Replace with project management API endpoint
// - [PDF_EXPORT_API] - Replace with PDF export endpoint
// ============================================================================

import React, { useState } from 'react';

interface POLineItem {
  id: string;
  material: string;
  hsnSac: string;
  quantity: number;
  unit: string;
  rate: number;
  amount: number;
}

export default function PurchaseOrderForm() {
  const [formData, setFormData] = useState({
    poNumber: '',
    vendor: '',
    projectId: '',
    projectName: '',
    items: [
      { id: '1', material: '', hsnSac: '', quantity: 1, unit: 'pieces', rate: 0, amount: 0 },
    ],
    expectedDeliveryDate: new Date().toISOString().split('T')[0],
    status: 'Draft',
  });

  const [submitting, setSubmitting] = useState(false);

  const computeTotals = () => {
    const subtotal = formData.items.reduce((sum, item) => sum + item.amount, 0);
    const tax = subtotal * 0.18;
    return { subtotal, tax, total: subtotal + tax };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    // TODO: Call POST /api/v1/purchase-orders API endpoint
    console.log('Submitting PO:', formData);
    setSubmitting(false);
  };

  const totals = computeTotals();

  return (
    <div style={{ padding: '2rem', fontFamily: 'system-ui, sans-serif' }}>
      <h1>Purchase Order Creation</h1>
      <p>US-4.1 - Purchase Order Creation Linked to Project (GA, Should)</p>

      <form onSubmit={handleSubmit} style={{ maxWidth: '900px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label>PO Number</label>
            <input
              type="text"
              value={formData.poNumber}
              onChange={(e) => setFormData({...formData, poNumber: e.target.value})}
              required
            />
          </div>
          <div>
            <label>Expected Delivery Date</label>
            <input
              type="date"
              value={formData.expectedDeliveryDate}
              onChange={(e) => setFormData({...formData, expectedDeliveryDate: e.target.value})}
              required
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label>Vendor</label>
            <input
              type="text"
              placeholder="Vendor Name"
              value={formData.vendor}
              onChange={(e) => setFormData({...formData, vendor: e.target.value})}
              required
            />
          </div>
          <div>
            <label>Project</label>
            <input
              type="text"
              value={formData.projectName}
              onChange={(e) => setFormData({...formData, projectName: e.target.value})}
              required
            />
          </div>
        </div>

        <div>
          <label>Items</label>
          <div style={{ border: '1px solid #dee2e6', borderRadius: '4px', padding: '1rem' }}>
            {formData.items.map((item, idx) => (
              <div key={item.id} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <input
                  type="text"
                  placeholder="Material"
                  value={item.material}
                  onChange={(e) => {
                    const items = [...formData.items];
                    items[idx].material = e.target.value;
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
              const items = [...formData.items, { id: crypto.randomUUID(), material: '', hsnSac: '', quantity: 1, unit: 'pieces', rate: 0, amount: 0 }];
              setFormData({...formData, items});
            }} style={{ marginTop: '0.5rem', background: '#e7f3fe', border: '1px solid #b8daff', color: '#004085', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer' }}>
              + Add Item
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label>Subtotal</label>
            <input type="text" value={totals.subtotal.toFixed(2)} readOnly />
          </div>
          <div>
            <label>GST (18%)</label>
            <input type="text" value={totals.tax.toFixed(2)} readOnly />
          </div>
          <div>
            <label>Total</label>
            <input type="text" value={totals.total.toFixed(2)} readOnly />
          </div>
        </div>

        <button type="submit" disabled={submitting} style={{ padding: '12px 24px', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: submitting ? 'not-allowed' : 'pointer', fontSize: '16px' }}>
          {submitting ? 'Creating PO...' : 'Create Purchase Order'}
        </button>
      </form>
    </div>
  );
}