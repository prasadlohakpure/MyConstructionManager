// ============================================================================
// MyConstructionManager - Shared-Phone Crew Attendance UI (US-3.1 & US-3.2 - GA, Must)
// ============================================================================
// PLACEHOLDERS TO REPLACE:
// - [API_BASE_URL] - Replace with actual API base URL (e.g., http://localhost:8000)
// - [API_KEY] - Replace with actual API key if required
// ============================================================================

import React, { useState, useEffect } from 'react';

export default function CrewAttendance() {
  const [crew, setCrew] = useState([
    { id: 1, name: 'Rajesh Kumar', role: 'Mason', subcontractor: 'ABC Constructions', checkedIn: false, checkInTime: null, checkOutTime: null },
    { id: 2, name: 'Suresh Mehta', role: 'Helper', subcontractor: 'ABC Constructions', checkedIn: false, checkInTime: null, checkOutTime: null },
    { id: 3, name: 'Vikram Singh', role: 'Site Engineer', subcontractor: 'XYZ Constructions', checkedIn: false, checkInTime: null, checkOutTime: null },
  ]);
  const [selectedWorker, setSelectedWorker] = useState(null);

  const [otpPin, setOtpPin] = useState('');
  const [attested, setAttested] = useState(false);
  const [attestedBy, setAttestedBy] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState('');

  const BASE_URL = 'http://localhost:8000/api/v1';

  // Fetch crew from API
  const fetchCrew = async () => {
    try {
      const response = await fetch(`${BASE_URL}/labor`);
      if (response.ok) {
        const data = await response.json();
        setCrew(data.map(l => ({
          id: labor.labor_id,
          name: labor.name,
          role: labor.role,
          subcontractor: labor.subcontractor || 'Unassigned',
          checkedIn: false,
          checkInTime: null,
          checkOutTime: null,
        })));
      }
    } catch (err) {
      console.error('Failed to fetch labor:', err);
    }
  };

  useEffect(() => {
    fetchCrew();
  }, []);

  const checkIn = async (worker) => {
    try {
      const response = await fetch(`${BASE_URL}/api/v1/attendance/check-in`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          labor_id: worker.labor_id || worker.id,
          project_id: 'PROJ-001',
        }),
      });
      if (response.ok) {
        const result = await response.json();
        setCrew(crew.map(w => {
          if (w.id === worker.id || w.labor_id === worker.labor_id) {
            return { ...w, checkedIn: true, checkInTime: new Date().toISOString() };
          }
          return w;
        }));
        setSuccess('Check-in recorded successfully');
        setTimeout(() => setSuccess(''), 3000);
      } else {
        throw new Error('Check-in failed');
      }
    } catch (err) {
      setError(err.message || 'Check-in failed');
      setTimeout(() => setError(''), 3000);
    }
  };

  const checkOut = async (worker) => {
    try {
      const response = await fetch(`${BASE_URL}/api/v1/attendance/check-out`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          labor_id: worker.labor_id || worker.id,
        }),
      });
      if (response.ok) {
        const result = await response.json();
          setCrew(crew.map(w => {
            if (w.id === worker.labor_id || w.labor_id === worker.labor_id) {
              return { ...w, checkedIn: false, checkOutTime: new Date().toISOString() };
            }
            return w;
          }));
          setSuccess('Check-out recorded successfully');
        setTimeout(() => setSuccess(''), 3000);
      } else {
        throw new Error('Check-out failed');
      }
    } catch (err) {
      setError(err.message || 'Check-out failed');
      setTimeout(() => setError(''), 3000);
    }
  };

  const attestAttendance = async () => {
    if (!otpPin) {
      setError('Please enter supervisor OTP/PIN');
      setTimeout(() => setError(''), 3000);
      return;
    }
    setLoading(true);
    try {
      // TODO: Replace with actual API call to attest attendance
      // const response = await fetch(`${BASE_URL}/api/v1/attendance/{attendance_id}/attest`, {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ attested_by: 'supervisor', otp_pin: otpPin, approve: true }),
      // });
      setAttested(true);
      setSuccess('Attendance attested successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || 'Attestation failed');
      setTimeout(() => setError(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '2rem', fontFamily: 'system-ui, sans-serif' }}>
      <h1>Shared-Phone Crew Attendance</h1>
      <p>US-3.1 & US-3.2 - Shared-Phone Crew Check-In/Check-Out with SSO/PIN Attestation (GA, Must)</p>

      {error && (
        <div style={{ padding: '10px', background: '#fee2e2', color: '#991b1b', borderRadius: '4px', marginBottom: '1rem' }}>
          {error}
        </div>
      )}
      {success && (
        <div style={{ padding: '10px', background: '#d1fae5', color: '#065f46', borderRadius: '4px', marginBottom: '1rem' }}>
          {success}
        </div>
      )}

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
          onClick={attestAttendance}
          disabled={!otpPin || loading}
          style={{ marginLeft: '10px', padding: '8px 16px', background: !otpPin || loading ? '#9ca3af' : '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: !otpPin || loading ? 'not-allowed' : 'pointer' }}
        >
          {loading ? 'Attesting...' : 'Attest Attendance'}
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
            <th style={{ padding: '8px', textAlign: 'center' }}></th>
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