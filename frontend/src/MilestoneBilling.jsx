import React, { useState } from "react";

export default function MilestoneBilling() {
  const [milestones] = useState([
    { id: 1, name: "Foundation", status: "Completed", amount: 500000, paid: 500000, due: 0, date: "2026-01-10" },
    { id: 2, name: "Structure", status: "In Progress", amount: 1200000, paid: 600000, due: 600000, date: "2026-02-15" },
    { id: 3, name: "Finishing", status: "Pending", amount: 800000, paid: 0, due: 800000, date: "2026-03-20" },
  ]);

  const totalAmount = milestones.reduce((sum, m) => sum + m.amount, 0);
  const totalPaid = milestones.reduce((sum, m) => sum + m.paid, 0);
  const totalDue = milestones.reduce((sum, m) => sum + m.due, 0);
  const paidPct = totalAmount > 0 ? Math.round((totalPaid / totalAmount) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 style={{ fontFamily: "var(--mcm-font-display)", fontSize: "1.5rem", fontWeight: 800, margin: 0 }}>
            Milestone Billing
          </h2>
          <p style={{ margin: "2px 0 0", fontSize: "0.86rem", color: "var(--mcm-text-muted)" }}>
            US-4.x — Milestone Billing (GA, Should)
          </p>
        </div>
        <button type="button" className="mcm-btn mcm-btn-primary mcm-btn-sm">
          + Add Milestone
        </button>
      </div>

      <div className="mcm-kpi-grid">
        <div className="mcm-card mcm-kpi-card">
          <div className="mcm-kpi-label">Total Contract Value</div>
          <div className="mcm-kpi-value mcm-currency">₹{totalAmount.toLocaleString("en-IN")}</div>
          <div style={{ fontSize: "0.78rem", color: "var(--mcm-text-muted)" }}>{milestones.length} milestones</div>
        </div>
        <div className="mcm-card mcm-kpi-card mcm-kpi-card--success">
          <div className="mcm-kpi-label">Total Paid</div>
          <div className="mcm-kpi-value mcm-currency" style={{ color: "var(--mcm-success)" }}>
            ₹{totalPaid.toLocaleString("en-IN")}
          </div>
          <div className="mcm-mono" style={{ fontSize: "0.78rem", color: "var(--mcm-text-muted)" }}>
            {paidPct}% collected
          </div>
        </div>
        <div className="mcm-card mcm-kpi-card mcm-kpi-card--amber">
          <div className="mcm-kpi-label">Total Due</div>
          <div className="mcm-kpi-value mcm-currency" style={{ color: "var(--mcm-danger)" }}>
            ₹{totalDue.toLocaleString("en-IN")}
          </div>
          <div style={{ fontSize: "0.78rem", color: "var(--mcm-text-muted)" }}>Outstanding balance</div>
        </div>
      </div>

      <div className="mcm-card">
        <div className="flex items-center justify-between mb-2">
          <span className="mcm-kpi-label">Overall Collection Progress</span>
          <span className="mcm-mono" style={{ fontWeight: 700, fontSize: "0.86rem" }}>{paidPct}%</span>
        </div>
        <div className="mcm-progress-track">
          <div className="mcm-progress-fill" style={{ width: `${paidPct}%` }} />
        </div>
      </div>

      <div className="mcm-table-wrap">
        <table className="mcm-table">
          <thead>
            <tr>
              <th>Milestone</th>
              <th style={{ textAlign: "center" }}>Status</th>
              <th style={{ textAlign: "right" }}>Amount (₹)</th>
              <th style={{ textAlign: "right" }}>Paid (₹)</th>
              <th style={{ textAlign: "right" }}>Due (₹)</th>
              <th>Due Date</th>
              <th style={{ textAlign: "center" }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {milestones.map((m) => (
              <tr key={m.id}>
                <td style={{ fontWeight: 600 }}>{m.name}</td>
                <td style={{ textAlign: "center" }}>
                  <span
                    className={`mcm-badge ${
                      m.status === "Completed"
                        ? "mcm-badge--success"
                        : m.status === "In Progress"
                        ? "mcm-badge--warning"
                        : "mcm-badge--info"
                    }`}
                  >
                    {m.status}
                  </span>
                </td>
                <td className="mcm-currency" style={{ textAlign: "right" }}>
                  ₹{m.amount.toLocaleString("en-IN")}
                </td>
                <td className="mcm-currency" style={{ textAlign: "right", color: "var(--mcm-success)" }}>
                  ₹{m.paid.toLocaleString("en-IN")}
                </td>
                <td
                  className="mcm-currency"
                  style={{ textAlign: "right", color: m.due > 0 ? "var(--mcm-danger)" : "var(--mcm-text-muted)" }}
                >
                  ₹{m.due.toLocaleString("en-IN")}
                </td>
                <td className="mcm-mono" style={{ fontSize: "0.84rem" }}>{m.date}</td>
                <td style={{ textAlign: "center" }}>
                  <button
                    type="button"
                    disabled={m.due === 0}
                    className="mcm-btn mcm-btn-secondary mcm-btn-sm"
                  >
                    {m.due === 0 ? "Settled" : "Pay"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
