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

export default function UPIPayments() {
  const [invoiceId, setInvoiceId] = useState("");
  const [amount, setAmount] = useState("");
  const [upiId, setUpiId] = useState("");
  const [paymentStatus, setPaymentStatus] = useState(null);

  const handleGenerate = (e) => {
    e.preventDefault();
    if (!invoiceId || !amount) return;
    setPaymentStatus({
      status: "pending",
      invoiceId,
      amount: parseFloat(amount),
      upiId: upiId || "merchant@upi",
      upiLink: `upi://pay?pa=${upiId || "merchant@upi"}&pn=MyConstructionManager&am=${amount}&cu=INR`,
    });
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight">
            UPI Payments
          </h1>
          <p className="text-sm text-muted-foreground">
            US-6.3 — UPI Payment Links / QR (GA, Must)
          </p>
        </div>
        <Button variant="outline" size="sm">
          New Payment
        </Button>
      </div>

      <Separator />

      <form onSubmit={handleGenerate} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="invoice-id">Invoice ID</Label>
            <Input
              id="invoice-id"
              type="text"
              placeholder="INV-2026-001"
              value={invoiceId}
              onChange={(e) => setInvoiceId(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="amount">Amount (₹)</Label>
            <Input
              id="amount"
              type="number"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="upi-id">UPI ID (optional)</Label>
            <Input
              id="upi-id"
              type="text"
              placeholder="merchant@upi"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
            />
          </div>
          <div className="flex items-end">
            <Button type="submit" variant="default">
              Generate Payment Link
            </Button>
          </div>
        </div>
      </form>

      {paymentStatus && (
        <Card className="p-6">
          <CardHeader>
            <CardTitle className="text-lg font-bold">Payment Link Generated</CardTitle>
            <Badge variant="warning" className="text-sm">
              Payment Pending
            </Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Invoice ID</Label>
                <p className="font-mono text-sm">{paymentStatus.invoiceId}</p>
              </div>
              <div className="space-y-2">
                <Label>Amount</Label>
                <p className="font-mono text-sm">₹{paymentStatus.amount.toLocaleString()}</p>
              </div>
              <div className="space-y-2">
                <Label>UPI ID</Label>
                <p className="font-mono text-sm">{paymentStatus.upiId}</p>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <p className="text-sm font-medium text-amber-700">Pending</p>
              </div>
            </div>

            <div className="bg-muted/50 p-4 rounded-lg border border-border">
              <Label htmlFor="upi-link" className="text-sm font-medium mb-2 block">
                UPI Payment Link
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  id="upi-link"
                  type="text"
                  value={paymentStatus.upiLink}
                  readOnly
                />
                <Button
                  type="button"
                  size="sm"
                  onClick={() => {
                    navigator.clipboard.writeText(paymentStatus.upiLink);
                  }}
                >
                  Copy
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
