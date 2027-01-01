import React, { useState } from "react";

export default function GSTINValidator() {
  const [gstin, setGstin] = useState("");
  const [result, setResult] = useState(null);

  const handleValidate = (e) => {
    e.preventDefault();
    if (!gstin) return;
    const gstinUpper = gstin.toUpperCase();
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
      stateCode,
      stateName: stateNames[stateCode] || "Unknown",
    });
  };

  const inputStateClass = result
    ? result.valid
      ? "mcm-input--valid"
      : "mcm-input--invalid"
    : "";

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 style={{ fontFamily: "var(--mcm-font-display)", fontSize: "1.5rem", fontWeight: 800, margin: 0 }}>
            GSTIN Validator
          </h2>
          <p style={{ margin: "2px 0 0", fontSize: "0.86rem", color: "var(--mcm-text-muted)" }}>
            US-1.2 — GSTIN Validation (GA, Must)
          </p>
        </div>
        <button
          type="button"
          className="mcm-btn mcm-btn-secondary mcm-btn-sm"
          onClick={() => {
            setGstin("");
            setResult(null);
          }}
        >
          New Validation
        </button>
      </div>

      <div className="mcm-card">
        <form onSubmit={handleValidate} className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-4 items-end">
          <div className="mcm-field" style={{ marginBottom: 0 }}>
            <label className="mcm-label" htmlFor="gstin-input">
              GSTIN Number (15 characters)
            </label>
            <input
              id="gstin-input"
              type="text"
              className={`mcm-input mcm-gstin ${inputStateClass}`}
              placeholder="27AAAPL1234C1Z2"
              value={gstin}
              onChange={(e) => setGstin(e.target.value.toUpperCase())}
              required
              maxLength={15}
            />
          </div>
          <button type="submit" className="mcm-btn mcm-btn-primary">
            Validate GSTIN
          </button>
        </form>
      </div>

      {result && (
        <div
          className="mcm-card"
          style={{
            borderLeft: `4px solid ${result.valid ? "var(--mcm-success)" : "var(--mcm-danger)"}`,
          }}
        >
          <div className="flex items-center justify-between mb-4">
            <h3 style={{ fontFamily: "var(--mcm-font-display)", fontWeight: 700, fontSize: "1.1rem", margin: 0 }}>
              {result.valid ? "Valid GSTIN" : "Invalid GSTIN"}
            </h3>
            <span className={`mcm-badge ${result.valid ? "mcm-badge--success" : "mcm-badge--danger"}`}>
              {result.valid ? "✓ Valid" : "✕ Invalid"}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="mcm-kpi-label">GSTIN Number</div>
              <p className="mcm-gstin" style={{ margin: "4px 0 0", fontWeight: 600 }}>{result.gstin}</p>
            </div>
            <div>
              <div className="mcm-kpi-label">State Code</div>
              <p className="mcm-mono" style={{ margin: "4px 0 0", fontWeight: 600 }}>{result.stateCode}</p>
            </div>
            <div>
              <div className="mcm-kpi-label">State Name</div>
              <p style={{ margin: "4px 0 0", fontWeight: 500 }}>{result.stateName}</p>
            </div>
            <div>
              <div className="mcm-kpi-label">State Jurisdiction</div>
              <p style={{ margin: "4px 0 0", fontSize: "0.9rem", color: "var(--mcm-text-secondary)" }}>
                {result.stateCode === "27"
                  ? "Maharashtra - Mumbai"
                  : "State jurisdiction based on state code"}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
