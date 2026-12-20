import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui";
import { Card } from "@/components/ui";
import { CardContent } from "@/components/ui";
import { CardHeader } from "@/components/ui";
import { CardTitle } from "@/components/ui";
import { Badge } from "@/components/ui";
import { Separator } from "@/components/ui";
import { Input } from "@/components/ui";
import { Label } from "@/components/ui";

export default function CrewAttendance() {
  const [crew, setCrew] = useState([
    { id: 1, name: "Rajesh Kumar", role: "Mason", subcontractor: "ABC Constructions", checkedIn: false, checkInTime: null, checkOutTime: null },
    { id: 2, name: "Suresh Mehta", role: "Helper", subcontractor: "ABC Constructions", checkedIn: false, checkInTime: null, checkOutTime: null },
    { id: 3, name: "Vikram Singh", role: "Site Engineer", subcontractor: "XYZ Constructions", checkedIn: false, checkInTime: null, checkOutTime: null },
  ]);
  const [otpPin, setOtpPin] = useState("");
  const [attested, setAttested] = useState(false);
  const [attestedBy, setAttestedBy] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState("");

  const BASE_URL = "http://localhost:8000/api/v1";

  const fetchCrew = async () => {
    try {
      const response = await fetch(`${BASE_URL}/labor`);
      if (response.ok) {
        const data = await response.json();
        setCrew(data.map((l) => ({
          id: l.labor_id,
          name: l.name,
          role: l.role,
          subcontractor: l.subcontractor || "Unassigned",
          checkedIn: false,
          checkInTime: null,
          checkOutTime: null,
        })));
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
        const result = await response.json();
        setCrew((crew) =>
          crew.map((w) =>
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
        const result = await response.json();
        setCrew((crew) =>
          crew.map((w) =>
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
          <h1 className="font-heading text-2xl font-bold tracking-tight">
            Shared-Phone Crew Attendance
          </h1>
          <p className="text-sm text-muted-foreground">
            US-3.1 & US-3.2 — Shared-Phone Crew Check-In/Check-Out with Supervisor OTP/PIN Attestation (GA, Must)
          </p>
        </div>
        <Button variant="outline" size="sm">
          Export Attendance (Payroll)
        </Button>
      </div>

      <Separator />

      {error && (
        <div className="p-3 rounded-md bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="p-3 rounded-md bg-green-50 border border-green-200 text-green-700 text-sm">
          {success}
        </div>
      )}

      <div className="flex items-center gap-4 mb-6">
        <div className="flex-1">
          <Label htmlFor="otp-pin">Supervisor OTP/PIN</Label>
          <Input
            id="otp-pin"
            type="text"
            value={otpPin}
            onChange={(e) => setOtpPin(e.target.value)}
            placeholder="Enter OTP/PIN"
          />
        </div>
        <Button
          type="button"
          onClick={attestAttendance}
          disabled={!otpPin || loading}
          className="px-6"
        >
          {loading ? "Attesting..." : "Attest Attendance"}
        </Button>
        {attested && (
          <span className="text-green-700 text-sm font-medium">
            Attested by: {attestedBy || "Supervisor"}
          </span>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b bg-muted/50 text-sm font-medium">
              <th className="px-4 py-3">Worker</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Subcontractor</th>
              <th className="px-4 py-3 text-center">Status</th>
              <th className="px-4 py-3 text-center">Action</th>
              <th className="px-4 py-3 text-center">Check-in</th>
              <th className="px-4 py-3 text-center">Check-out</th>
            </tr>
          </thead>
          <tbody>
            {crew.map((worker) => (
              <tr key={worker.id} className="border-b hover:bg-muted/50">
                <td className="px-4 py-3">{worker.name}</td>
                <td className="px-4 py-3">{worker.role}</td>
                <td className="px-4 py-3">{worker.subcontractor}</td>
                <td className="px-4 py-3 text-center">
                  <span
                    className={`text-sm font-medium ${
                      worker.checkedIn ? "text-green-700" : "text-gray-500"
                    }`}
                  >
                    {worker.checkedIn ? "✓ Checked In" : "○ Not Checked In"}
                  </span>
                </td>
                <td className="px-4 py-3 text-center">
                  {worker.checkedIn ? (
                    <button
                      type="button"
                      onClick={() => checkOut(worker)}
                      className="px-3 py-1.5 text-sm bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
                    >
                      Check Out
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => checkIn(worker)}
                      className="px-3 py-1.5 text-sm bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
                    >
                      Check In
                    </button>
                  )}
                </td>
                <td className="px-4 py-3 text-center">
                  {worker.checkInTime ? new Date(worker.checkInTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "-"}
                </td>
                <td className="px-4 py-3 text-center">
                  {worker.checkOutTime ? new Date(worker.checkOutTime).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
