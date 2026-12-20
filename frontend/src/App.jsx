import React, { useState } from "react";
import { Button } from "@/components/ui";
import { Card } from "@/components/ui";
import { Badge } from "@/components/ui";
import { CardContent } from "@/components/ui";
import { CardHeader } from "@/components/ui";
import { CardTitle } from "@/components/ui";
import { Separator } from "@/components/ui";
import GSTInvoiceForm from "./GSTInvoiceForm";
import GSTINValidator from "./GSTINValidator";
import SDRForm from "./SDRForm";
import CrewAttendance from "./CrewAttendance";
import MilestoneBilling from "./MilestoneBilling";
import UPIPayments from "./UpiPayments";
import ProjectDashboard from "./ProjectDashboard";
import RoleBasedAccess from "./RoleBasedAccess";

export default function ConstructionManagerApp() {
  const [activeScreen, setActiveScreen] = useState("dashboard");

  const screens = [
    { key: "dashboard", label: "Dashboard", icon: "D", Component: ProjectDashboard },
    { key: "gstin", label: "GSTIN Validator", icon: "G", Component: GSTINValidator },
    { key: "invoice", label: "GST Invoice", icon: "I", Component: GSTInvoiceForm },
    { key: "sdr", label: "Daily Report", icon: "S", Component: SDRForm },
    { key: "attendance", label: "Crew Attendance", icon: "C", Component: CrewAttendance },
    { key: "payments", label: "UPI Payments", icon: "P", Component: UPIPayments },
    { key: "milestones", label: "Milestones", icon: "M", Component: MilestoneBilling },
    { key: "roles", label: "Roles & Access", icon: "R", Component: RoleBasedAccess },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border">
        <div className="flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-on-primary font-bold text-sm">
              CM
            </div>
            <h1 className="font-heading text-xl font-bold tracking-tight">
              MyConstructionManager
            </h1>
          </div>
          <nav className="hidden md:flex items-center gap-2">
            {screens.map((screen) => (
              <Button
                key={screen.key}
                variant={activeScreen === screen.key ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveScreen(screen.key)}
              >
                {screen.label}
              </Button>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm">
              ☰
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="font-heading text-2xl font-bold tracking-tight">
                {screens.find((s) => s.key === activeScreen)?.label}
              </h2>
              <p className="text-sm text-muted-foreground">
                Construction Management Dashboard — Indian Market SaaS
              </p>
            </div>
            <Button variant="outline" size="sm">
              Export Report
            </Button>
          </div>

          <Separator />

          <div className="mt-6">
            {screens.map((screen) => (
              <div
                key={screen.key}
                className={`hidden ${activeScreen === screen.key ? "block" : "hidden"}`}
              >
                <screen.Component />
              </div>
            ))}
          </div>
        </div>
      </main>

      <footer className="border-t border-border bg-muted/50 py-4">
        <div className="max-w-7xl mx-auto px-6 text-xs text-muted-foreground">
          MyConstructionManager SaaS — Construction Management Dashboard (Indian Market SaaS)
          &nbsp;|&nbsp; GA Version v0.1.0 &nbsp;|&nbsp; Premium features via 0NEX/0NEX-ProjectManager
        </div>
      </footer>
    </div>
  );
}
