// ============================================================================
// MyConstructionManager - Shared-Phone Crew Attendance UI (US-3.1 - GA, Must)
// ============================================================================
// PLACEHOLDERS TO REPLACE:
// - [API_ENDPOINT] - Replace with actual API base URL
// - [OTP_VERIFICATION_API] - Replace with OTP verification endpoint
// - [ATTENDANCE_EXPORT_API] - Replace with attendance export endpoint
// ============================================================================

import React, { useState } from 'react';

export default function CrewAttendance() {
  const [crew, setCrew] = useState([
    { id: 1, name: 'Rajesh Kumar', role: 'Mason', subcontractor: 'ABC Constructions', checkedIn: false, checkInTime: null, checkOutTime: null },
    { id: 2, name: 'Suresh Mehta', role='Helper', subcontractor: 'ABC Constructions', checkedIn: false, checkInTime: null, checkOutTime: null },
  ]);
  const [selectedWorker, setSelectedWorker] = useState(null);

  const [otpPin, setOtpPin] = useState('');
  const [attested, setAttested] = useState(false);

  const checkIn = (worker) => {
    const updated = crew.map(w => {
      if (w.id === worker.id) {
        return { ...w, checkedIn: true, checkInTime: new Date().toISOString() };
      }
      return w;
    });
    setCrew(updated);
  };

  const checkOut = (worker) => {
    const updated = crew.map(w => {
      if (w.id === worker.id && w.checkedIn) {
        return { ...w, checkedIn: false, checkOutTime: new Date().toISOString() };
      }
      return w;
    });
    setCrew(updated);
  };

  const attestAttendance = () => {
    if (!otpPin) {
      alert('Please enter supervisor OTP/PIN');
      return;
    }
    setAttested(true);
    alert('Attendance attested successfully!');
  };

  return (
    <div style={{ padding: '2rem', fontFamily: 'system-ui, sans-serif' }}>
      <h1>Shared-Phone Crew Attendance</h1>
      <p>US-3.1 - Shared-Phone Crew Check-In/Check-Out (GA, Must)</p>

      <div style={{ marginBottom: '1rem' }}>
        <label>Supervisor OTP/PIN</label>
        <input
          type="text"
          value={otpPin}
          onChange={(e) => setOtpPin(e.target.value)}
          placeholder="Enter OTP/PIN"
        />
        <button
          type="button"
          onClick={() => attestAttendance()}
          disabled={!otpPin}
          style={{ marginLeft: '10px', padding: '8px 16px', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: otpPin ? 'pointer' : 'not-allowed' }}
        >
          Attest Attendance
        </button>
        {attested && <span style={{ color: 'green', marginLeft: '10px' }}>{attestedBy ? `Attested by: ${attestedBy}` : 'Attested'}</span>}
      </div>

      <h2>Crew Check-In/Check-Out</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '1rem' }}>
        <thead>
          <tr style={{ background: '#f8f9fa' }}>
            <th style={{ padding: '8px', textAlign: 'left' }}>Worker</th>
            <th style={{ padding: '8px', textAlign: 'left' }}>Role</th>
            <th style={{ padding: '8px', textAlign: 'left' }}>Subcontractor</th>
            <th style={{ padding: '8px', textAlign: 'center' }}>Status</th>
            <th style={{ padding: '8px', textAlign: 'center' }}>Action</th>
            <th style={{ padding: '8px', textAlign: 'center' }}>Check-in</th>
            <th style={{ padding: '8px', textAlign: 'center' }}</th>
            <th style={{ padding: '8px', textAlign: 'center' }}</th>
          </tr>
        </thead>
        <tbody>
          {crew.map((worker) => (
            <tr key={worker.id} style={{ borderBottom: '1px solid #dee2e6' }}>
              <td style={{ padding: '8px' }}>{worker.name}</td>
              <td style={{ padding: '8px' }}>{worker.role}</td>
              <td style={{ padding: '8px' }}>{worker.subcontractor}</td>
              <td style={{ padding: '8px', textAlign: 'center' }}>
                <span style={{ color: worker.checkedIn ? 'green' : 'gray', fontWeight: 'bold' }}>
                  {worker.checkedIn ? '✓ Checked In' : '○ Not Checked In'}
                </span>
              </td>
              <td style={{ padding: '8px', textAlign: 'center' }}>
                {worker.checkedIn ? (
                  <button
                    type="button"
                    onClick={() => checkOut(worker)}
                    style={{ padding: '6px 12px', background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                  >
                    Check Out
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => checkIn(worker)}
                    style={{ padding: '6px 12px', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                  >
                    Check In
                  </button>
                )}
              </td>
              <td style={{ padding: '8px', textAlign: 'center' }}>
                {worker.checkInTime ? new Date(worker.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
              </td>
              <td style={{ padding: '8px', textAlign: 'center' }}>
                {worker.checkOutTime ? new Date(worker.checkOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ marginTop: '1rem' }}>
        <button
          type="button"
          onClick={() => alert('Exporting daily/weekly attendance for payroll...')}
          style={{ padding: '10px 20px', background: '#6c757d', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          Export Attendance (Payroll)
        </button>
      </div>
    </div>
  );
}