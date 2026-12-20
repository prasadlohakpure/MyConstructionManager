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

export default function MilestoneBilling() {
  const [milestones, setMilestones] = useState([
    { id: 1, name: "Foundation", status: "Completed", amount: 500000, paid: 500000, due: 0, date: "2026-01-10" },
    { id: 2, name: "Structure", status: "In Progress", amount: 1200000, paid: 600000, due: 600000, date: "2026-02-15" },
    { id: 3, name: "Finishing", status: "Pending", amount: 800000, paid: 0, due: 800000, date: "2026-03-20" },
  ]);

  const totalAmount = milestones.reduce((sum, m) => sum + m.amount, 0);
  const totalPaid = milestones.reduce((sum, m) => sum + m.paid, 0);
  const totalDue = milestones.reduce((sum, m) => sum + m.due, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight">
            Milestone Billing
          </h1>
          <p className="text-sm text-muted-foreground">
            US-4.x — Milestone Billing (GA, Should)
          </p>
        </div>
        <Button variant="outline" size="sm">
          Add Milestone
        </Button>
      </div>

      <Separator />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Amount</p>
              <p className="text-2xl font-bold">₹{totalAmount.toLocaleString()}</p>
            </div>
            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              ₹
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Paid</p>
              <p className="text-2xl font-bold text-green-600">₹{totalPaid.toLocaleString()}</p>
            </div>
            <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center text-green-600">
              ₹
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Due</p>
              <p className="text-2xl font-bold text-red-600">₹{totalDue.toLocaleString()}</p>
            </div>
            <div className="h-8 w-8 rounded-full bg-red-100 flex items-center justify-center text-red-600">
              ₹
            </div>
          </div>
        </Card>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm border-collapse">
          <thead>
            <tr className="border-b bg-muted/50 text-sm font-medium">
              <th className="px-4 py-3">Milestone</th>
              <th className="px-4 py-3 text-center">Status</th>
              <th className="px-4 py-3 text-right">Amount</th>
              <th className="px-4 py-3 text-right">Paid</th>
              <th className="px-4 py-3 text-right">Due</th>
              <th className="px-4 py-3">Due Date</th>
              <th className="px-4 py-3 text-center">Action</th>
            </tr>
          </thead>
          <tbody>
            {milestones.map((m) => (
              <tr key={m.id} className="border-b hover:bg-muted/30">
                <td className="px-4 py-3">{m.name}</td>
                <td className="px-4 py-3 text-center">
                  <Badge variant={m.status === "Completed" ? "success" : m.status === "In Progress" ? "warning" : "default"}>
                    {m.status}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right font-mono">{m.amount.toLocaleString()}</td>
                <td className="px-4 py-3 text-right font-mono">{m.paid.toLocaleString()}</td>
                <td className="px-4 py-3 text-right font-mono text-red-600">{m.due.toLocaleString()}</td>
                <td className="px-4 py-3 text-right font-mono">{m.date}</td>
                <td className="px-4 py-3 text-center">
                  <Button variant="outline" size="sm">
                    Pay
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
