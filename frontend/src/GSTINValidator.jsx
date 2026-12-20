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
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui";

export default function GSTINValidator() {
  const [gstin, setGstin] = useState("");
  const [result, setResult] = useState(null);

  const handleValidate = (e) => {
    e.preventDefault();
    if (!gstin) return;
    const gstinUpper = gstin.toUpperCase();
    // GSTIN validation logic
    const isValid = /^[0-9]{2}[A-Z0-9]{13}[A-Z0-9]$/.test(gstinUpper);
    const stateCode = gstinUpper.substring(0, 2);
    const stateNames = {
      "01": "Jammu and Kashmir", "02": "Himachal Pradesh", "03": "Punjab",
      "04": "Chandigarh", "05": "Uttarakhand", "06": "Haryana",
      "07": "Delhi", "08": "Rajasthan", "09": "Uttar Pradesh",
      "10": "Bihar", "11": "Sikkim", "12": "Arunachal Pradesh",
      "13": "Nagaland", "14": "Manipur", "15": "Mizoram",
      "16": "Tripura", "17": "Meghalaya", "18": "Assam",
      "19": "West Bengal", "20": "Jharkhand", "21": "Odisha",
      "22": "Chhattisgarh", "23": "Madhya Pradesh", "24": "Gujarat",
      "25": "Daman and Diu", "26": "Dadra and Nagar Haveli", "27": "Maharashtra",
      "28": "Karnataka", "29": "Goa", "30": "Lakshadweep", "31": "Kerala",
      "32": "Tamil Nadu", "33": "Puducherry", "34": "Andaman and Nicobar Islands",
      "35": "Telangana", "36": "Andhra Pradesh", "37": "Ladakh",
      "38": "Other Territory", "99": "Centre Jurisdiction",
    };
    setResult({
      valid: isValid,
      gstin: gstinUpper,
      stateCode: stateCode,
      stateName: stateNames[stateCode] || "Unknown",
    });
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight">
            GSTIN Validator
          </h1>
          <p className="text-sm text-muted-foreground">
            US-1.2 — GSTIN Validation (GA, Must)
          </p>
        </div>
        <Button variant="outline" size="sm">
          New Validation
        </Button>
      </div>

      <Separator />

      <form onSubmit={handleValidate} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="gstin-input">GSTIN Number</Label>
            <Input
              id="gstin-input"
              type="text"
              placeholder="27AAAPL1234C1Z2"
              value={gstin}
              onChange={(e) => setGstin(e.target.value.toUpperCase())}
              required
              maxLength={15}
            />
          </div>
          <div className="flex items-end">
            <Button type="submit" variant="default">
              Validate GSTIN
            </Button>
          </div>
        </div>
      </form>

      {result && (
        <Card className={result.valid ? "border-green-200/50" : "border-red-200/50"}>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-bold">
              {result.valid ? "Valid GSTIN" : "Invalid GSTIN"}
            </CardTitle>
            <Badge
              variant={result.valid ? "success" : "destructive"}
            >
              {result.valid ? "Valid" : "Invalid"}
            </Badge>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>GSTIN Number</Label>
              <p className="font-mono text-sm">{result.gstin}</p>
            </div>
            <div className="space-y-2">
              <Label>State Code</Label>
              <p className="font-mono text-sm">{result.stateCode}</p>
            </div>
            <div className="space-y-2">
              <Label>State Name</Label>
              <p className="text-sm">{result.stateName}</p>
            </div>
            <div className="space-y-2">
              <Label>State Jurisdiction</Label>
              <p className="text-sm">{result.stateCode === "27" ? "Maharashtra - Mumbai" : "State jurisdiction based on state code"}</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
