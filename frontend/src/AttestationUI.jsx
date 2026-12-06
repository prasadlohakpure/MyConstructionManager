// ============================================================================
// MyConstructionManager - Supervisor OTP/PIN Attestation UI (US-3.2 - GA, Must)
// ============================================================================
// PLACEHOLDERS TO REPLACE:
// - [API_ENDPOINT] - Replace with actual API base URL
// - [OTP_VERIFICATION_API] - Replace with OTP verification endpoint
// - [TENANT_ID] - Replace with actual tenant ID for multi-tenancy
// ============================================================================

import React, { useState } from 'react';

export default function AttestationUI({
  onAttestationComplete,
  initialAttested = false,
}) {
  const [otpPin, setOtpPin] = useState('');
  const [attested, setAttested] = useState(initialAttested);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState('');

  const BASE_URL = 'http://localhost:8000/api/v1';

  const handleAttest = async (e) => {
    e.preventDefault();
    if (!otpPin.trim()) {
      setError('Please enter supervisor OTP/PIN');
      setTimeout(() => setError(null), 3000);
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // TODO: Call actual attestation API endpoint
      // const response = await fetch(`${BASE_URL}/api/v1/attendance/${attendanceId}/attest`, {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({
        //   attested_by: 'supervisor_1',
        //   otp_pin: otpPin,
        //   approve: true,
        //   }),
      // });
      // if (response.ok) {
      setAttested(true);
      setSuccess('Attendance attested successfully!');
      setTimeout(() => setSuccess(null), 3000);
      // }
    } catch (err) {
      setError(err.message || 'Attestation failed');
      setTimeout(() => setError(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  const resetAttestation = () => {
    setAttested(false);
    setOtpPin('');
    setError(null);
    setSuccess(null);
  };

  return (
    <div style={{ padding: '2rem', fontFamily: 'system-ui, sans-serif' }}>
      <h2>Supervisor OTP/PIN Attestation</h1>
      <p>US-3.2 - Supervisor OTP/PIN Attestation (GA, Must)</p>

      {attested ? (
        <div style={{ padding: '1rem', background: '#d1fae5', color: '#065f46', borderRadius: '4px', marginBottom: '1rem' }}>
          <strong>✓ Attendance Attested Successfully</strong>
          <p>Attendance record has been verified and attested by supervisor.</p>
          <button
            type="button"
            onClick={resetAttestation}
            style={{ marginTop: '0.5rem', padding: '6px 12px', background: '#6c757d', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            Reset
          </button>
        </div>
      ) : (
        <>
          <div>
            <label>Attestation ID</label>
            <input
              type="text"
              placeholder="Enter Attendance ID"
              style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px', marginBottom: '1rem' }}
            />
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label>Supervisor OTP/PIN</label>
            <input
              type="password"
              value={otpPin}
              onChange={(e) => setOtpPin(e.target.value)}
              placeholder="Enter 6-digit OTP/PIN"
              style={{ width: '100%', padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
            />
          </div>
          <button
            type="button"
            onClick={handleAttest}
            disabled={loading || !otpPin.trim()}
            style={{
              padding: '10px 20px',
              background: !otpPin.trim() || loading ? '#9ca3af' : '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: !otpPin.trim() || loading ? 'not-allowed' : 'pointer',
              fontSize: '1rem',
            }}
          >
            {loading ? 'Attesting...' : 'Attest Attendance'}
          </button>
        </>
      )}

      {error && (
        <div style={{ padding: '1rem', background: '#fee2e2', color: '#991b1b', borderRadius: '4px', marginTop: '1rem' }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {success && (
        <div style={{ padding: '1rem', background: '#d1fae5', color: '#065f46', borderRadius: '4px', marginTop: '1rem' }}>
          <strong>Success:</strong> {success}
        </div>
      )}
    </div>
  );
}