import React, { useState } from "react";
import { Plus } from "lucide-react";

export default function ProjectDashboard() {
  const [dashboardData] = useState({
    activeSdrs: 5,
    pendingInvoices: 3,
    overduePayments: 2,
    retentionHeld: 250000,
    upcomingMilestones: 4,
    recentAttendance: 45,
  });

  const [selectedProject, setSelectedProject] = useState("");

  const projects = [
    { id: "PROJ-001", name: "Highway Expansion", status: "Active", progress: 65 },
    { id: "PROJ-002", name: "Bridge Construction", status: "Active", progress: 45 },
    { id: "PROJ-003", name: "Residential Complex", status: "Planning", progress: 20 },
  ];

  const visibleProjects = selectedProject
    ? projects.filter((p) => p.id === selectedProject)
    : projects;

  const kpis = [
    { label: "Active SDRs (7 Days)", value: dashboardData.activeSdrs, variant: "mcm-kpi-card--info", meta: "On-site reports" },
    { label: "Pending Invoices", value: dashboardData.pendingInvoices, variant: "mcm-kpi-card--amber", meta: "Awaiting approval" },
    { label: "Overdue Payments", value: dashboardData.overduePayments, variant: "mcm-kpi-card--amber", meta: "Follow up required" },
    { label: "Retention Held", value: `₹${dashboardData.retentionHeld.toLocaleString("en-IN")}`, variant: "mcm-kpi-card--success", meta: "INR tabular ledger", currency: true },
    { label: "Upcoming Milestones", value: dashboardData.upcomingMilestones, variant: "", meta: "Next 30 days" },
    { label: "Recent Attendance", value: dashboardData.recentAttendance, variant: "mcm-kpi-card--success", meta: "Verified crew" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2
            style={{
              fontFamily: "var(--mcm-font-display)",
              fontSize: "1.5rem",
              fontWeight: 800,
              margin: 0,
            }}
          >
            Project Dashboard
          </h2>
          <p style={{ margin: "2px 0 0", fontSize: "0.86rem", color: "var(--mcm-text-muted)" }}>
            US-8.1 — Project Dashboard (GA, Must)
          </p>
        </div>

        <div className="mcm-field" style={{ marginBottom: 0, minWidth: 220 }}>
          <label className="mcm-label" htmlFor="project-filter">
            Filter by Project
          </label>
          <select
            id="project-filter"
            className="mcm-select"
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
          >
            <option value="">All Projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="mcm-kpi-grid">
        {kpis.map((card) => (
          <div key={card.label} className={`mcm-card mcm-card-interactive mcm-kpi-card ${card.variant}`}>
            <div className="mcm-kpi-label">{card.label}</div>
            <div className={`mcm-kpi-value ${card.currency ? "mcm-currency" : ""}`}>
              {card.value}
            </div>
            <div style={{ fontSize: "0.78rem", color: "var(--mcm-text-muted)" }}>
              {card.meta}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="mcm-card" style={{ padding: 0, overflow: "hidden" }}>
            <div
              style={{
                padding: "18px 20px",
                borderBottom: "1px solid var(--mcm-border-subtle)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <h3 style={{ fontFamily: "var(--mcm-font-display)", fontWeight: 700, fontSize: "1.05rem", margin: 0 }}>
                Project List
              </h3>
              <span className="mcm-badge mcm-badge--enterprise">0NEX Portfolio</span>
            </div>
            <div className="mcm-table-wrap" style={{ border: "none", borderRadius: 0 }}>
              <table className="mcm-table">
                <thead>
                  <tr>
                    <th>Project</th>
                    <th>Progress</th>
                    <th style={{ textAlign: "center" }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleProjects.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{p.name}</div>
                        <div className="mcm-mono" style={{ fontSize: "0.75rem", color: "var(--mcm-text-muted)" }}>
                          {p.id}
                        </div>
                      </td>
                      <td style={{ minWidth: 160 }}>
                        <div className="mcm-progress-track">
                          <div className="mcm-progress-fill" style={{ width: `${p.progress}%` }} />
                        </div>
                        <div className="mcm-mono" style={{ fontSize: "0.75rem", marginTop: 4, color: "var(--mcm-text-secondary)" }}>
                          {p.progress}%
                        </div>
                      </td>
                      <td style={{ textAlign: "center" }}>
                        <span className={`mcm-badge ${p.status === "Active" ? "mcm-badge--success" : "mcm-badge--warning"}`}>
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="mcm-card">
            <h3 style={{ fontFamily: "var(--mcm-font-display)", fontWeight: 700, fontSize: "1.05rem", margin: "0 0 14px" }}>
              Quick Actions
            </h3>
            <div className="flex flex-col gap-3">
              <button type="button" className="mcm-btn mcm-btn-primary w-full justify-start">
                <Plus size={16} strokeWidth={2.2} aria-hidden="true" />
                <span>Create SDR</span>
              </button>
              <button type="button" className="mcm-btn mcm-btn-navy w-full justify-start">
                Create GST Invoice
              </button>
              <button type="button" className="mcm-btn mcm-btn-secondary w-full justify-start">
                Check Crew Attendance
              </button>
              <button type="button" className="mcm-btn mcm-btn-secondary w-full justify-start">
                Mark UPI Payment
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
