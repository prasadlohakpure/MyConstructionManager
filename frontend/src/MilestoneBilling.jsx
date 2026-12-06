// ============================================================================
// MyConstructionManager - Milestone Billing & Payment Tracking UI (US-6.1 - GA, Must)
// ============================================================================
// PLACEHOLDERS TO REPLACE:
// - [API_ENDPOINT] - Replace with actual API base URL
// - [PAYMENT_API] - Replace with payment processing API endpoint
// - [MILESTONE_API] - Replace with milestone tracking API endpoint
// ============================================================================

import React, { useState } from 'react';

export default function MilestoneBilling() {
  const [milestones, setMilestones] = useState([
    {
      id: 'M-001',
      projectId: 'PROJ-001',
      projectName: 'Highway Expansion',
      name: 'Foundation Work',
      amount: 500000,
      dueDate: '2026-02-15',
      actualDate: '',
      amountReceived: 250000,
      mode: 'UPI',
      reference: 'UPI1234567890',
      status: 'Partially Paid',
    },
    {
      id: 'M-002',
      projectId: 'PROJ-001',
      projectName: 'Highway Expansion',
      amount: 750000,
      dueDate: '2026-03-15',
      actualDate: '',
      amountReceived: 0,
      mode: '',
      reference: '',
      status: 'Pending',
    },
    {
      id: 'M-003',
      projectId: 'PROJ-002',
      projectName: 'Bridge Construction',
      amount: 1200000,
      dueDate: '2026-01-30',
      actualDate: '',
      amountReceived: 0,
      mode: '',
      reference: '',
      status: 'Overdue',
    },
  ]);

  const [editingMilestone, setEditingMilestone] = useState(null);
  const [editData, setEditData] = useState({});

  const calculateTotals = () => {
    const totalAmount = milestones.reduce((sum, m) => sum + m.amount, 0);
    const totalReceived = milestones.reduce((sum, m) => sum + m.amountReceived, 0);
    return {
      totalAmount,
      totalReceived,
      pending: totalAmount - totalReceived,
    };
  };

  const handleMilestonePayment = (id) => {
    const milestone = milestones.find(m => m.id === id);
    if (!milestone) return;

    const amountReceived = parseFloat(prompt('Enter amount received (₹):', milestone.amountReceived.toString()));
    if (isNaN(amountReceived) || amountReceived < 0) return;

    const date = prompt('Enter payment date (YYYY-MM-DD):', new Date().toISOString().split('T')[0]);
    if (!date) return;

    const mode = prompt('Enter payment mode (UPI/NEFT/Cheque):', 'UPI');
    if (!mode) return;

    const reference = prompt('Enter payment reference:', '');
    if (!reference) return;

    const newAmountReceived = milestone.amountReceived + amountReceived;
    const newStatus = newAmountReceived >= milestone.amount ? 'Paid' : 'Partially Paid';

    setMilestones(milestones.map(m =>
      m.id === id
        ? { ...m, amountReceived: newAmountReceived, actualDate: date, mode, reference, status: newStatus }
        : m
    ));
  };

  const totals = calculateTotals();

  return (
    <div style={{ padding: '2rem', fontFamily: 'system-ui, sans-serif' }}>
      <h1>Milestone Billing & Payment Tracking</h1>
      <p>US-6.1 - Milestone Billing & Payment Tracking (GA, Must)</p>

      <div style={{ display: 'flex', gap: '2rem', marginBottom: '2rem' }}>
        <div style={{ padding: '1rem', background: '#e7f3fe', borderRadius: '4px', flex: 1 }}>
          <h3 style={{ margin: 0, color: '#004085' }}>{totals.totalAmount.toLocaleString()}</h3>
          <p style={{ margin: 0, color: '#004085' }}>Total Milestone Amount</p>
        </div>
        <div style={{ padding: '1rem', background: '#d1fae5', borderRadius: '4px', flex: 1 }}>
          <h3 style={{ margin: 0, color: '#065f46' }}>{totals.totalReceived.toLocaleString()}</h3>
          <p style={{ margin: 0, color: '#065f46' }}>Amount Received</p>
        </div>
        <div style={{ padding: '1rem', background: '#fef2f2', borderRadius: '4px', flex: 1 }}>
          <h3 style={{ margin: 0, color: '#991b1b' }}>{totals.pending.toLocaleString()}</h3>
          <p style={{ margin: 0, color: '#991b1b' }}>Pending Payments</p>
        </div>
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '1rem' }}>
        <thead>
          <tr style={{ background: '#f8f9fa' }}>
            <th style={{ padding: '8px', textAlign: 'left' }}>Project</th>
            <th style={{ padding: '8px', textAlign: 'left' }}>Milestone</th>
            <th style={{ padding: '8px', textAlign: 'right' }}>Amount (₹)</th>
            <th style={{ padding: '8px', textAlign: 'right' }}>Received (₹)</th>
            <th style={{ padding: '8px', textAlign: 'right' }}>Pending (₹)</th>
            <th style={{ padding: '8px', textAlign: 'center' }}>Due Date</th>
            <th style={{ padding: '8px', textAlign: 'center' }}>Status</th>
            <th style={{ padding: '8px', textAlign: 'center' }}>Action</th>
          </tr>
        </thead>
        <tbody>
          {milestones.map((m) => (
            <tr key={m.id} style={{ borderBottom: '1px solid #dee2e6' }}>
              <td style={{ padding: '8px' }}>{m.projectName}</td>
              <td style={{ padding: '8px' }}>{m.name}</td>
              <td style={{ padding: '8px', textAlign: 'right' }}>{m.amount.toLocaleString()}</td>
              <td style={{ padding: '8px', textAlign: 'right' }}>{m.amountReceived.toLocaleString()}</td>
              <td style={{ padding: '8px', textAlign: 'right' }}>{(m.amount - m.amountReceived).toLocaleString()}</td>
              <td style={{ padding: '8px', textAlign: 'center' }}>{m.dueDate}</td>
              <td style={{ padding: '8px', textAlign: 'center' }}>
                <span style={{
                  padding: '4px 8px',
                  borderRadius: '4px',
                  fontSize: '12px',
                  color: m.status === 'Paid' ? '#155724' : m.status === 'Partially Paid' ? '#92400e' : '#721c24',
                  backgroundColor: m.status === 'Paid' ? '#d4edda' : m.status === 'Partially Paid' ? '#fff3cd' : '#f8d7da'
                }}>
                  {m.status}
                </span>
              </td>
              <td style={{ padding: '8px', textAlign: 'center' }}>
                {m.status !== 'Paid' ? (
                  <button
                    type="button"
                    onClick={() => handleMilestonePayment(m.id)}
                    style={{ padding: '6px 12px', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                  >
                    Record Payment
                  </button>
                ) : (
                  <span style={{ color: '#155724', fontWeight: 'bold' }}>Paid ✓</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ marginTop: '1rem' }}>
        <p><strong>Summary:</strong> Total Amount: ₹{totals.totalAmount.toLocaleString()} | Received: ₹{totals.totalReceived.toLocaleString()} | Pending: ₹{totals.pending.toLocaleString()}</p>
      </div>
    </div>
  );
}