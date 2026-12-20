import React, { useState } from "react";
import { Button } from "@/components/ui";
import { Card } from "@/components/ui";
import { CardContent } from "@/components/ui";
import { CardHeader } from "@/components/ui";
import { CardTitle } from "@/components/ui";
import { Badge } from "@/components/ui";
import { Separator } from "@/components/ui";
import { Input } from "@/components/ui";
import { Label } from "@/components/ui";
import { Select } from "@/components/ui";

export default function ProjectDashboard() {
  const [dashboardData, setDashboardData] = useState({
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight">
            Project Dashboard
          </h1>
          <p className="text-sm text-muted-foreground">
            US-8.1 — Project Dashboard (GA, Must)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Label htmlFor="project-filter">Filter by Project:</Label>
          <Select id="project-filter" value={selectedProject} onChange={(e) => setSelectedProject(e.target.value)}>
            <option value="">All Projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        {[
          { label: "Active SDRs (Last 7 Days)", value: dashboardData.activeSdrs, color: "bg-blue-50 text-blue-700 border-blue-200" },
          { label: "Pending Invoices", value: dashboardData.pendingInvoices, color: "bg-amber-50 text-amber-700 border-amber-200" },
          { label: "Overdue Payments", value: dashboardData.overduePayments, color: "bg-red-50 text-red-700 border-red-200" },
          { label: "Retention Held (₹)", value: dashboardData.retentionHeld.toLocaleString(), color: "bg-green-50 text-green-700 border-green-200" },
          { label: "Upcoming Milestones", value: dashboardData.upcomingMilestones, color: "bg-indigo-50 text-indigo-700 border-indigo-200" },
          { label: "Recent Attendance", value: dashboardData.recentAttendance, color: "bg-cyan-50 text-cyan-700 border-cyan-200" },
        ].map((card) => (
          <Card key={card.label} className={card.color + " border"}>
            <CardHeader>
              <CardTitle className="text-lg font-bold">{card.value}</CardTitle>
              <p className="text-xs">{card.label}</p>
            </CardHeader>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-bold">Project List</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50 text-sm font-medium">
                      <th className="px-4 py-3">Project Name</th>
                      <th className="px-4 py-3 text-center">Progress</th>
                      <th className="px-4 py-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map((p) => (
                      <tr key={p.id} className="border-b hover:bg-muted/30">
                        <td className="px-4 py-3">{p.name}</td>
                        <td className="px-4 py-3 text-center">
                          <div className="h-2 w-full rounded-full bg-border">
                            <div className={`h-full rounded-full bg-primary ${p.progress < 50 ? "bg-amber-500" : p.progress < 75 ? "bg-blue-500" : "bg-green-500"}`} style={{ width: `${p.progress}%` }} />
                          </div>
                          <span className="text-xs">{p.progress}%</span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <Badge variant={p.status === "Active" ? "success" : "warning"}>
                            {p.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-bold">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="default" className="w-full justify-start">
                Create SDR
              </Button>
              <Button variant="outline" className="w-full justify-start">
                Create Invoice
              </Button>
              <Button variant="outline" className="w-full justify-start">
                Check Attendance
              </Button>
              <Button variant="outline" className="w-full justify-start">
                Mark Payment
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
