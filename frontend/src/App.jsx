import React, { useState } from "react";
import {
  LayoutDashboard,
  SearchCheck,
  Receipt,
  ClipboardList,
  Users,
  IndianRupee,
  Flag,
  ShieldCheck,
} from "lucide-react";
import { ThemeSwitcher } from "./styles/App.jsx";
import GSTInvoiceForm from "./GSTInvoiceForm";
import GSTINValidator from "./GSTINValidator";
import SDRForm from "./SDRForm";
import CrewAttendance from "./CrewAttendance";
import MilestoneBilling from "./MilestoneBilling";
import UPIPayments from "./UpiPayments";
import ProjectDashboard from "./ProjectDashboard";
import RoleBasedAccess from "./RoleBasedAccess";

const SCREENS = [
  { key: "dashboard", label: "Dashboard", tag: "US-8.1", Icon: LayoutDashboard, Component: ProjectDashboard },
  { key: "gstin", label: "GSTIN Validator", tag: "US-1.2", Icon: SearchCheck, Component: GSTINValidator },
  { key: "invoice", label: "GST Invoice", tag: "US-1.1", Icon: Receipt, Component: GSTInvoiceForm },
  { key: "sdr", label: "Daily Report", tag: "US-2.1", Icon: ClipboardList, Component: SDRForm },
  { key: "attendance", label: "Crew Attendance", tag: "US-3.1", Icon: Users, Component: CrewAttendance },
  { key: "payments", label: "UPI Payments", tag: "US-6.3", Icon: IndianRupee, Component: UPIPayments },
  { key: "milestones", label: "Milestones", tag: "US-4.x", Icon: Flag, Component: MilestoneBilling },
  { key: "roles", label: "Roles & Access", tag: "US-8.2", Icon: ShieldCheck, Component: RoleBasedAccess },
];

export default function ConstructionManagerApp() {
  const [activeScreen, setActiveScreen] = useState("dashboard");
  const current = SCREENS.find((s) => s.key === activeScreen) || SCREENS[0];

  return (
    <div className="mcm-shell">
      {/* Architectural Navy Sidebar */}
      <aside className="mcm-sidebar" aria-label="Primary Navigation">
        <div className="mcm-brand">
          <div className="mcm-brand-mark" aria-hidden="true">CM</div>
          <div>
            <div
              style={{
                fontFamily: "var(--mcm-font-display)",
                fontWeight: 800,
                fontSize: "0.98rem",
                lineHeight: 1.2,
                color: "var(--mcm-text-on-dark)",
              }}
            >
              MyConstruction
            </div>
            <div style={{ fontSize: "0.75rem", color: "rgba(248, 250, 252, 0.78)" }}>
              Nirmana Slate · GA v0.1.0
            </div>
          </div>
        </div>

        <nav className="flex flex-col gap-1">
          {SCREENS.map((screen) => {
            const isActive = activeScreen === screen.key;
            return (
              <button
                key={screen.key}
                type="button"
                className={`mcm-nav-item ${isActive ? "is-active" : ""}`}
                onClick={() => setActiveScreen(screen.key)}
                aria-current={isActive ? "page" : undefined}
              >
                <span className="flex items-center gap-2.5">
                  <screen.Icon size={17} strokeWidth={1.9} aria-hidden="true" />
                  <span>{screen.label}</span>
                </span>
                <span
                  className="mcm-mono"
                  style={{ fontSize: "0.75rem", opacity: isActive ? 0.95 : 0.78 }}
                >
                  {screen.tag}
                </span>
              </button>
            );
          })}
        </nav>

        <div
          style={{
            marginTop: "auto",
            padding: "12px",
            borderRadius: "var(--mcm-radius-sm)",
            background: "rgba(255, 255, 255, 0.06)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            fontSize: "0.75rem",
            color: "rgba(248, 250, 252, 0.82)",
          }}
        >
          <span
            className="mcm-badge mcm-badge--enterprise"
            style={{
              marginBottom: 6,
              background: "rgba(109, 40, 217, 0.38)",
              color: "#e9d5ff",
              borderColor: "rgba(216, 180, 254, 0.5)",
            }}
          >
            0NEX Flags
          </span>
          <div>Premium enterprise modules managed downstream.</div>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex flex-col min-h-screen min-w-0">
        <header className="mcm-topbar">
          <div>
            <div className="flex items-center gap-2">
              <h1
                style={{
                  fontFamily: "var(--mcm-font-display)",
                  fontWeight: 800,
                  fontSize: "1.25rem",
                  margin: 0,
                  color: "var(--mcm-text-primary)",
                }}
              >
                {current.label}
              </h1>
              <span className="mcm-badge mcm-badge--info mcm-mono">{current.tag}</span>
            </div>
            <p style={{ margin: 0, fontSize: "0.78rem", color: "var(--mcm-text-muted)" }}>
              Indian Construction Management SaaS · GST, INR &amp; Offline Field Ready
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <ThemeSwitcher />
            <button type="button" className="mcm-btn mcm-btn-secondary mcm-btn-sm">
              Export Report
            </button>
          </div>
        </header>

        {/* Mobile / Tablet Navigation Strip */}
        <div
          className="md:hidden overflow-x-auto px-4 pt-3 pb-1 flex gap-2"
          aria-label="Mobile Navigation"
        >
          {SCREENS.map((screen) => (
            <button
              key={screen.key}
              type="button"
              className={`mcm-btn mcm-btn-sm shrink-0 ${
                activeScreen === screen.key ? "mcm-btn-primary" : "mcm-btn-secondary"
              }`}
              onClick={() => setActiveScreen(screen.key)}
            >
              {screen.label}
            </button>
          ))}
        </div>

        <main className="mcm-main flex-1">
          {SCREENS.map((screen) => (
            <div
              key={screen.key}
              className={activeScreen === screen.key ? "block" : "hidden"}
            >
              <screen.Component />
            </div>
          ))}
        </main>

        <footer
          style={{
            borderTop: "1px solid var(--mcm-border-subtle)",
            background: "var(--mcm-bg-surface-subtle)",
            padding: "14px 28px",
            fontSize: "0.76rem",
            color: "var(--mcm-text-muted)",
            display: "flex",
            flexWrap: "wrap",
            gap: "8px",
            justifyContent: "space-between",
          }}
        >
          <span>MyConstructionManager — Nirmana Slate &amp; Safety Amber Theme</span>
          <span className="mcm-mono">GA v0.1.0 · 0NEX Enterprise Ready</span>
        </footer>
      </div>
    </div>
  );
}
