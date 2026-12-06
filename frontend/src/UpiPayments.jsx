// ============================================================================
// MyConstructionManager - UPI Payment Links/QR UI (US-6.3 - GA, Must)
// ============================================================================
// PLACEHOLDERS TO REPLACE:
// - [API_ENDPOINT] - Replace with actual API base URL
// - [UPI_QR_GENERATE_API] - Replace with UPI QR generation endpoint
// - [PAYMENT_STATUS_API] - Replace with payment status update endpoint
// ============================================================================

import React, { useState } from 'react';

export default function UPIPayments() {
  const [invoiceId, setInvoiceId] = useState('');
  const [amount, setAmount] = useState('');
  const [qrData, setQrData] = useState(null);
  const [paymentLink, setPaymentLink] = useState('');
  const [paymentStatus, setPaymentStatus] = useState(null);

  const generateUPILink = (e) => {
    e.preventDefault();
    // TODO: Call API to generate UPI payment link
    // POST /api/v1/invoices/{invoiceId}/upi-link
    setPaymentLink(`upi://pay?pa=merchant@upi&pn=MyConstructionManager&am=${amount}&cu=INR`);
    setPaymentStatus({ status: 'Pending', message: 'Payment link generated - awaiting payment' });
  };

  return (
    <div style={{ padding: '2rem', fontFamily: 'system-ui, sans-serif' }}>
      <h1>UPI Payment Links & QR Collections</h1>
      <p>US-6.3 - UPI Payment Links & QR for Collections (GA, Must)</p>

      <div style={{ display: 'flex', gap: '2rem', marginBottom: '2rem' }}>
        <div style={{ padding: '1rem', background: '#e7f3fe', borderRadius: '4px', flex: 1 }}>
          <h3 style={{ margin: 0, color: '#004085' }}>{paymentStatus ? paymentStatus.status : '-'}</h3>
          <p style={{ margin: 0, color: '#004085' }}>{paymentStatus ? paymentStatus.message : 'No pending payments'}</p>
        </div>
        <div style={{ padding: '1rem', background: '#d4edda', borderRadius: '4px', flex: 1 }}>
          <h3 style={{ margin: 0, color: '#155724' }}>{amount ? `₹${amount}` : '0'}</h3>
          <p style={{ margin: 0, color: '#155724' }}>Pending Collections</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        <div style={{ padding: '1rem', border: '1px solid #dee2e6', borderRadius: '4px' }}>
          <h3>Generate UPI Payment Link</h3>
          <form onSubmit={generateUPILink} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label>Invoice ID</label>
              <input
                type="text"
                placeholder="INV-001"
                value={invoiceId}
                onChange={(e) => setInvoiceId(e.target.value)}
                required
              />
            </div>
            <div>
              <label>Amount (₹)</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>
            <button type="submit" style={{ padding: '10px 20px', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
              Generate UPI Payment Link
            </button>
          </form>
        </div>

        <div style={{ padding: '1rem', border: '1px solid #dee2e6', borderRadius: '4px' }}>
          <h3>UPI QR Code</h3>
          {paymentLink ? (
            <div style={{ padding: '1rem', background: '#f8f9fa', border: '1px solid #dee2e6', borderRadius: '4px' }}>
              <p>Scan QR Code to Pay:</p>
              <div style={{ background: 'white', padding: '1rem', border: '1px solid #ccc', borderRadius: '4px' }}>
                <p>UPI: {paymentLink}</p>
                <button
                  type="button"
                  onClick={() => navigator.clipboard.writeText(paymentLink)}
                  style={{ marginTop: '0.5rem', padding: '6px 12px', background: '#6c757d', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                >
                  Copy Payment Link
                </button>
              </div>
            </div>
          ) : (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#6c757d' }}>
              Generate a payment link to see QR code
            </div>
          )}
        </div>
      </div>

      <div style={{ marginTop: '2rem' }}>
        <h3>Payment Status</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8f9fa' }}>
              <th style={{ padding: '8px', textAlign: 'left' }}>Invoice</th>
              <th style={{ padding: '8px', textAlign: 'right' }}>Amount</th>
              <th style={{ padding: '8px', textAlign: 'center' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr style={{ borderBottom: '1px solid #dee2e6' }}>
              <td style={{ padding: '8px' }}>INV-001</td>
              <td style={{ padding: '8px', textAlign: 'right' }}>₹50,000</td>
              <td style={{ padding: '8px', textAlign: 'center' }}>
                <span style={{ color: '#28a745', fontWeight: 'bold' }}>Paid ✓</span>
              </td>
            </tr>
            <tr style={{ borderBottom: '1px solid #dee2e6' }}>
              <td style={{ padding: '8px' }}>INV-002</td>
              <td style={{ padding: '8px', textAlign: 'right' }}>₹75,000</td>
              <td style={{ padding: '8px', textAlign: 'center' }}>
                <span style={{ color: '#ffc107', fontWeight: 'bold' }}>Pending ⏳</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}