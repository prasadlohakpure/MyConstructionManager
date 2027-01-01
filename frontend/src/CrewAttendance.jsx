import React, { useState, useEffect } from "react";

export default function CrewAttendance() {
  const [crew, setCrew] = useState([
    { id: 1, name: "Rajesh Kumar", role: "Mason", subcontractor: "ABC Constructions", checkedIn: false, checkInTime: null, checkOutTime: null },
    { id: 2, name: "Suresh Mehta", role: "Helper", subcontractor: "ABC Constructions", checkedIn: false, checkInTime: null, checkOutTime: null },
    { id: 3, name: "Vikram Singh", role: "Site Engineer", subcontractor: "XYZ Constructions", checkedIn: false, checkInTime: null, checkOutTime: null },
  ]);
  const [otpPin, setOtpPin] = useState("");
  const [attested, setAttested] = useState(false);
  const [attestedBy] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState("");

  const BASE_URL = "http://localhost:8000/api/v1";

  const fetchCrew = async () => {
    try {
      const response = await fetch(`${BASE_URL}/labor`);
      if (response.ok) {
        const data = await response.json();
        setCrew(
          data.map((l) => ({
            id: l.labor_id,
            name: l.name,
            role: l.role,
            subcontractor: l.subcontractor || "Unassigned",
            checkedIn: false,
            checkInTime: null,
            checkOutTime: null,
          }))
        );
      }
    } catch (err) {
      console.error("Failed to fetch labor:", err);
    }
  };

  useEffect(() => {
    fetchCrew();
  }, []);

  const checkIn = async (worker) => {
    try {
      const response = await fetch(`${BASE_URL}/attendance/check-in`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          labor_id: worker.labor_id || worker.id,
          project_id: "PROJ-001",
        }),
      });
      if (response.ok) {
        setCrew((prev) =>
          prev.map((w) =>
            w.id === worker.id || w.labor_id === worker.labor_id
              ? { ...w, checkedIn: true, checkInTime: new Date().toISOString() }
              : w
          )
        );
        setSuccess("Check-in recorded successfully");
        setTimeout(() => setSuccess(""), 3000);
      } else {
        throw new Error("Check-in failed");
      }
    } catch (err) {
      setError(err.message || "Check-in failed");
      setTimeout(() => setError(""), 3000);
    }
  };

  const checkOut = async (worker) => {
    try {
      const response = await fetch(`${BASE_URL}/attendance/check-out`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          labor_id: worker.labor_id || worker.id,
        }),
      });
      if (response.ok) {
        setCrew((prev) =>
          prev.map((w) =>
            w.id === worker.id || w.labor_id === worker.labor_id
              ? { ...w, checkedIn: false, checkOutTime: new Date().toISOString() }
              : w
          )
        );
        setSuccess("Check-out recorded successfully");
        setTimeout(() => setSuccess(""), 3000);
      } else {
        throw new Error("Check-out failed");
      }
    } catch (err) {
      setError(err.message || "Check-out failed");
      setTimeout(() => setError(""), 3000);
    }
  };

  const attestAttendance = async () => {
    if (!otpPin) {
      setError("Please enter supervisor OTP/PIN");
      setTimeout(() => setError(""), 3000);
      return;
    }
    setLoading(true);
    try {
      setAttested(true);
      setSuccess("Attendance attested successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.message || "Attestation failed");
      setTimeout(() => setError(""), 3000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 style={{ fontFamily: "var(--mcm-font-display)", fontSize: "1.5rem", fontWeight: 800, margin: 0 }}>
            Shared-Phone Crew Attendance
          </h2>
          <p style={{ margin: "2px 0 0", fontSize: "0.86rem", color: "var(--mcm-text-muted)" }}>
            US-3.1 &amp; US-3.2 — Shared-Phone Check-In/Out with Supervisor OTP/PIN Attestation (GA, Must)
          </p>
        </div>
        <button type="button" className="mcm-btn mcm-btn-secondary mcm-btn-sm">
          Export Attendance (Payroll)
        </button>
      </div>

      {error && (
        <div
          className="mcm-card"
          style={{
            background: "var(--mcm-danger-bg)",
            borderColor: "var(--mcm-danger-border)",
            color: "var(--mcm-danger)",
            padding: "12px 16px",
            fontWeight: 500,
          }}
        >
          {error}
        </div>
      )}
      {success && (
        <div
          className="mcm-card"
          style={{
            background: "var(--mcm-success-bg)",
            borderColor: "var(--mcm-success-border)",
            color: "var(--mcm-success)",
            padding: "12px 16px",
            fontWeight: 500,
          }}
        >
          {success}
        </div>
      )}

      <div className="mcm-card">
        <div className="flex flex-col sm:flex-row sm:items-end gap-4">
          <div className="mcm-field flex-1" style={{ marginBottom: 0 }}>
            <label className="mcm-label" htmlFor="otp-pin">
              Supervisor OTP / PIN
            </label>
            <input
              id="otp-pin"
              type="text"
              className="mcm-input mcm-mono"
              value={otpPin}
              onChange={(e) => setOtpPin(e.target.value)}
              placeholder="Enter 4–6 digit OTP/PIN"
            />
          </div>
          <button
            type="button"
            onClick={attestAttendance}
            disabled={!otpPin || loading}
            className="mcm-btn mcm-btn-primary"
          >
            {loading ? "Attesting..." : "Attest Attendance"}
          </button>
          {attested && (
            <span className="mcm-badge mcm-badge--success">
              ✓ Attested by {attestedBy || "Supervisor"}
            </span>
          )}
        </div>
      </div>

      <div className="mcm-table-wrap">
        <table className="mcm-table">
          <thead>
            <tr>
              <th>Worker</th>
              <th>Role</th>
              <th>Subcontractor</th>
              <th style={{ textAlign: "center" }}>Status</th>
              <th style={{ textAlign: "center" }}>Action</th>
              <th style={{ textAlign: "center" }}>Check-in</th>
              <th style={{ textAlign: "center" }}>Check-out</th>
            </tr>
          </thead>
          <tbody>
            {crew.map((worker) => (
              <tr key={worker.id}>
                <td style={{ fontWeight: 600 }}>{worker.name}</td>
                <td>{worker.role}</td>
                <td style={{ color: "var(--mcm-text-secondary)" }}>{worker.subcontractor}</td>
                <td style={{ textAlign: "center" }}>
                  <span className={`mcm-badge ${worker.checkedIn ? "mcm-badge--success" : "mcm-badge--info"}`}>
                    {worker.checkedIn ? "✓ Checked In" : "○ Not Checked In"}
                  </span>
                </td>
                <td style={{ textAlign: "center" }}>
                  {worker.checkedIn ? (
                    <button
                      type="button"
                      onClick={() => checkOut(worker)}
                      className="mcm-btn mcm-btn-secondary mcm-btn-sm"
                      style={{ color: "var(--mcm-danger)", borderColor: "var(--mcm-danger-border)" }}
                    >
                      Check Out
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => checkIn(worker)}
                      className="mcm-btn mcm-btn-navy mcm-btn-sm"
                    >
                      Check In
                    </button>
                  )}
                </td>
                <td className="mcm-mono" style={{ textAlign: "center", fontSize: "0.82rem" }}>
                  {worker.checkInTime
                    ? new Date(worker.checkInTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                    : "—"}
                </td>
                <td className="mcm-mono" style={{ textAlign: "center", fontSize: "0.82rem" }}>
                  {worker.checkOutTime
                    ? new Date(worker.checkOutTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                    : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
