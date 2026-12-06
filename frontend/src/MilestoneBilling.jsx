// ============================================================================
// MyConstructionManager - Milestone Billing & Payment Tracking UI (US-6.1 - GA, Must)
// ============================================================================
// PLACEHOLDERS TO REPLACE:
// - [API_ENDPOINT] - Replace with actual API base URL
// - [PAYMENT_STATUS_API] - Replace with payment status update endpoint
// ============================================================================

import React, { useState } from 'react';

export default function MilestoneBilling() {
  const [milestones, setMilestones] = useState([
    { id: 1, projectId: 'PROJ-001', projectName: 'Highway Expansion', amount: 500000, dueDate: '2026-02-15', actualDate: '', amountReceived: 0, mode: '', reference: '', status: 'Pending' },
    { id: 2, projectId: 'PROJ-001', projectName: 'Highway Expansion', amount: 750000, dueDate: '2026-03-15', actualDate: '', amountReceived: 0, mode: '', reference: '', status: 'Pending' },
    { id: 3, projectId: 'PROJ-002', projectName: 'Bridge Construction', amount: 1200000, dueDate: '2026-01-30', actualDate: '', amountReceived: 0, mode: '', reference: '', status: 'Overdue' },
  ]);

  const [editingMilestone, setEditingMilestone] = useState(null);
  const [editData, setEditData] = useState({});

  const markPaid = (id, amountReceived, date, mode, reference) => {
    setMilestones(milestones.map(m => {
      if (m.id === id) {
        return { ...m, amountReceived, actualDate: date, mode, reference, status: amountReceived >= m.amount ? 'Paid' : 'Partially Paid' };
      }
      return m;
    }));
  };

  const totalPending = milestones.reduce((sum, m) => sum + (m.amount - m.amountReceived), 0);
  const overdueCount = milestones.filter(m => m.status === 'Overdue').length;

  return (
    <div style={{ padding: '2rem', fontFamily: 'system-ui, sans-serif' }}>
      <h1>Milestone Billing & Payment Tracking</h1>
      <p>US-6.1 - Milestone Billing & Payment Tracking (GA, Must)</p>

      <div style={{ display: 'flex', gap: '2rem', marginBottom: '2rem' }}>
        <div style={{ padding: '1rem', background: '#e7f3fe', borderRadius: '4px', flex: 1 }}>
          <h3 style={{ margin: 0, color: '#004085' }}>{totalPending}</h3>
          <p style={{ margin: 0, color: '#004085' }}>Pending Payments (₹)</p>
        </div>
        <div style={{ padding: '1rem', background: '#f8d7da', borderRadius: '4px', flex: 1 }}>
          <h3 style={{ margin: 0, color: '#721c24' }}>{overdueCount}</h3>
          <p style={{ margin: 0, color: '#721c24' }}>Overdue Payments</p>
        </div>
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '2rem' }}>
        <thead>
          <tr style={{ background: '#f8f9fa' }}>
            <th style={{ padding: '8px', textAlign: 'left' }}>Project</th>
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
              <td style={{ padding: '8px', textAlign: 'right' }}>{m.amount.toLocaleString()}</td>
              <td style={{ padding: '8px', textAlign: 'right' }}>{m.amountReceived.toLocaleString()}</td>
              <td style={{ padding: '8px', textAlign: 'right' }}>{(m.amount - m.amountReceived).toLocaleString()}</td>
              <td style={{ padding: '8px', textAlign: 'center' }}>{m.dueDate}</td>
              <td style={{ padding: '8px', textAlign: 'center' }}>
                <span style={{
                  padding: '4px 8px',
                  borderRadius: '4px',
                  fontSize: '12px',
                  color: m.status === 'Paid' ? '#155724',
                  backgroundColor: m.status === 'Paid' ? '#d4edda' : m.status === 'Partially Paid' ? '#fff3cd' : '#f8d7da'
                }}>
                  {m.status}
                </span>
              </td>
              <td style={{ padding: '8px', textAlign: 'center' }}>
                {m.status !== 'Paid' ? (
                  <button
                    type="button"
                    onClick={() => {
                      const amountReceived = parseFloat(prompt('Enter amount received (₹):'));
                      const date = prompt('Enter actual payment date (YYYY-MM-DD):');
                      const mode = prompt('Enter payment mode (UPI/NEFT/Cheque):');
                      const reference = prompt('Enter payment reference:');
                      if (amountReceived && date && mode && reference) {
                        markPaid(m.id, amountReceived, date, mode, reference);
                      }
                    }}
                    style={{ padding: '6px 12px', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                  >
                    Record Payment
                  </button>
                ) : (
                  <span style={{ color: '#155724' }}>Paid ✓</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}