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

const GST_RATE_OPTIONS = [
  { value: 5, label: "5% - Affordable Housing" },
  { value: 12, label: "12% - Other Construction" },
  { value: 18, label: "18% - Works Contract" },
];

const GST_STATE_CODES = [
  { code: "01", name: "Jammu and Kashmir" },
  { code: "07", name: "Delhi" },
  { code: "09", name: "Uttar Pradesh" },
  { code: "27", name: "Maharashtra" },
  { code: "29", name: "Karnataka" },
  { code: "33", name: "Tamil Nadu" },
];

const initialItem = {
  id: crypto.randomUUID(),
  description: "",
  hsnSac: "",
  quantity: 1,
  unit: "pieces",
  rate: 0,
  amount: 0,
};

export default function GSTInvoiceForm() {
  const [formData, setFormData] = useState({
    invoiceNumber: "",
    invoiceDate: new Date().toISOString().split("T")[0],
    clientGstin: "",
    vendorGstin: "",
    companyStateCode: "27",
    items: [initialItem],
    gstRatePercent: 12,
    placeOfSupplyStateCode: "",
    reverseCharge: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [generatedPdfUrl, setGeneratedPdfUrl] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});

  const validateForm = () => {
    const errors = {};
    if (!formData.invoiceNumber.trim()) errors.invoiceNumber = "Invoice number is required";
    if (!formData.clientGstin.trim()) errors.clientGstin = "GSTIN is required";
    if (formData.clientGstin && !/^[0-9]{2}[A-Z0-9]{13}[A-Z0-9]$/.test(formData.clientGstin.toUpperCase())) {
      errors.clientGstin = "Invalid GSTIN format";
    }
    if (formData.items.some((i) => !i.description.trim() || i.quantity <= 0 || i.rate <= 0)) {
      errors.items = "All items must have valid description, quantity, and rate";
    }
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const computeTotals = () => {
    const subtotal = formData.items.reduce((sum, item) => sum + item.amount, 0);
    const rate = formData.gstRatePercent / 100;
    const taxAmount = subtotal * rate;
    return {
      subtotal,
      cgst: formData.reverseCharge ? 0 : taxAmount / 2,
      sgst: formData.reverseCharge ? 0 : taxAmount / 2,
      igst: formData.reverseCharge ? taxAmount : 0,
      total: subtotal + taxAmount,
    };
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setSubmitting(true);
    setGeneratedPdfUrl(`/api/v1/invoices/${formData.invoiceNumber}/pdf`);
    setTimeout(() => setSubmitting(false), 1500);
  };

  const totals = computeTotals();

  const addItem = () => {
    setFormData((prev) => ({
      ...prev,
      items: [...prev.items, { ...initialItem, id: crypto.randomUUID() }],
    }));
  };

  const removeItem = (index) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const updateItem = (index, field, value) => {
    setFormData((prev) => {
      const items = [...prev.items];
      items[index] = { ...items[index], [field]: value };
      if (field === "quantity" || field === "rate") {
        items[index].amount = items[index].quantity * items[index].rate;
      }
      return { ...prev, items };
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight">
            GST Invoice Generation
          </h1>
          <p className="text-sm text-muted-foreground">
            US-1.1 — GST Invoice Generation from Project Work (GA, Must)
          </p>
        </div>
        <Button variant="outline" size="sm">
          New Invoice
        </Button>
      </div>

      <Separator />

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="invoice-number">Invoice Number</Label>
            <Input
              id="invoice-number"
              type="text"
              value={formData.invoiceNumber}
              onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })}
              required
            />
            {validationErrors.invoiceNumber && (
              <p className="text-xs text-red-600">{validationErrors.invoiceNumber}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="invoice-date">Invoice Date</Label>
            <Input
              id="invoice-date"
              type="date"
              value={formData.invoiceDate}
              onChange={(e) => setFormData({ ...formData, invoiceDate: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="client-gstin">Client GSTIN</Label>
            <Input
              id="client-gstin"
              type="text"
              placeholder="27AAAPL1234C1Z2"
              value={formData.clientGstin.toUpperCase()}
              onChange={(e) => setFormData({ ...formData, clientGstin: e.target.value.toUpperCase() })}
              required
            />
            {validationErrors.clientGstin && (
              <p className="text-xs text-red-600">{validationErrors.clientGstin}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="vendor-gstin">Vendor GSTIN</Label>
            <Input
              id="vendor-gstin"
              type="text"
              placeholder="27AAAPL1234C1Z2"
              value={formData.vendorGstin.toUpperCase()}
              onChange={(e) => setFormData({ ...formData, vendorGstin: e.target.value.toUpperCase() })}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="company-state-code">Company State Code</Label>
            <Select id="company-state-code" value={formData.companyStateCode} onChange={(e) => setFormData({ ...formData, companyStateCode: e.target.value })}>
              {GST_STATE_CODES.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.code} - {s.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="place-of-supply">Place of Supply State (optional)</Label>
            <Select id="place-of-supply" value={formData.placeOfSupplyStateCode || ""} onChange={(e) => setFormData({ ...formData, placeOfSupplyStateCode: e.target.value || undefined })}>
              <option value="">Same as company state</option>
              {GST_STATE_CODES.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.code} - {s.name}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div>
          <Label>Items</Label>
          {formData.items.map((item, idx) => (
            <div key={item.id} className="flex flex-col gap-2 sm:flex-row sm:items-end gap-4 mb-3 border-b border-border pb-2 last:border-0">
              <div className="flex-1">
                <Label className="text-xs">Description</Label>
                <Input
                  type="text"
                  placeholder="Description"
                  value={item.description}
                  onChange={(e) => updateItem(index, "description", e.target.value)}
                />
              </div>
              <div className="w-20">
                <Label className="text-xs">HSN/SAC</Label>
                <Input
                  type="text"
                  placeholder="HSN/SAC"
                  value={item.hsnSac}
                  onChange={(e) => updateItem(index, "hsnSac", e.target.value)}
                />
              </div>
              <div className="w-20">
                <Label className="text-xs">Qty</Label>
                <Input
                  type="number"
                  placeholder="Qty"
                  value={item.quantity}
                  onChange={(e) => updateItem(index, "quantity", parseFloat(e.target.value) || 0)}
                />
              </div>
              <div className="w-24">
                <Label className="text-xs">Unit</Label>
                <Input
                  type="text"
                  placeholder="Unit"
                  value={item.unit}
                  onChange={(e) => updateItem(index, "unit", e.target.value)}
                />
              </div>
              <div className="w-28">
                <Label className="text-xs">Rate (₹)</Label>
                <Input
                  type="number"
                  placeholder="Rate"
                  value={item.rate}
                  onChange={(e) => updateItem(index, "rate", parseFloat(e.target.value) || 0)}
                />
              </div>
              <button
                type="button"
                onClick={() => removeItem(index)}
                className="text-red-600 hover:text-red-700 font-medium"
              >
                ×
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={addItem}
            className="flex items-center gap-2 mt-2 text-sm font-medium text-primary bg-primary/10 hover:bg-primary/20 px-3 py-2 rounded-md"
          >
            + Add Item
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="gst-rate">GST Rate (%)</Label>
            <Select id="gst-rate" value={formData.gstRatePercent} onChange={(e) => setFormData({ ...formData, gstRatePercent: parseFloat(e.target.value) })}>
              {GST_RATE_OPTIONS.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <input
              id="reverse-charge"
              type="checkbox"
              checked={formData.reverseCharge}
              onChange={(e) => setFormData({ ...formData, reverseCharge: e.target.checked })}
            />
            <Label htmlFor="reverse-charge" className="ml-2 text-sm font-medium">
              Reverse Charge
            </Label>
          </div>
        </div>

        <div className="bg-muted/50 p-4 rounded-lg border border-border">
          <h4 className="text-sm font-medium mb-3">Tax Summary</h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Subtotal:</span>
              <span className="float-right font-medium">{totals.subtotal.toFixed(2)}</span>
            </div>
            <div>
              <span className="text-muted-foreground">CGST:</span>
              <span className="float-right font-medium">{totals.cgst.toFixed(2)}</span>
            </div>
            <div>
              <span className="text-muted-foreground">SGST:</span>
              <span className="float-right font-medium">{totals.sgst.toFixed(2)}</span>
            </div>
            <div>
              <span className="text-muted-foreground">IGST:</span>
              <span className="float-right font-medium">{totals.igst.toFixed(2)}</span>
            </div>
            <div className="col-span-2 border-t pt-2 font-bold">
              <span>Total:</span>
              <span className="float-right">{totals.total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 px-6 bg-primary text-on-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed rounded-md font-medium transition-colors"
        >
          {submitting ? "Generating..." : "Generate GST Invoice & Download PDF"}
        </button>

        {generatedPdfUrl && (
          <div className="mt-4">
            <h3 className="text-sm font-medium">Generated Invoice</h3>
            <a
              href={generatedPdfUrl}
              download
              target="_blank"
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-on-primary hover:bg-primary/90 rounded-md font-medium text-sm"
            >
              Download PDF Invoice
            </a>
          </div>
        )}
      </form>
    </div>
  );
}
