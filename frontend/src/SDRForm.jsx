import React, { useState } from "react";
import { Camera } from "lucide-react";

export default function SDRForm() {
  const [formData, setFormData] = useState({
    reportDate: new Date().toISOString().split("T")[0],
    projectId: "",
    projectName: "",
    weather: "Sunny",
    laborCountOwn: 0,
    laborCountSubcontractor: 0,
    workCompleted: "",
    workPlanned: "",
    materialConsumed: "",
    delaysIssues: "",
    language: "en",
    photos: [],
  });
  const [language, setLanguage] = useState("en");
  const [syncState, setSyncState] = useState("synced");

  const translations = {
    en: {
      title: "Site Daily Report (SDR)",
      reportDate: "Report Date",
      projectId: "Project ID",
      projectName: "Project Name",
      weather: "Weather",
      laborCountOwn: "Labor Count (Own)",
      laborCountSubcontractor: "Labor Count (Subcontractor)",
      workCompleted: "Work Completed",
      workPlanned: "Work Planned",
      materialConsumed: "Material Consumed",
      delaysIssues: "Delays / Issues",
      photos: "Photos (Camera/Gallery)",
      submit: "Submit SDR",
      synced: "Synced",
      pending: "Offline · Queued",
      failed: "Sync Failed",
    },
    hi: {
      title: "दैनिक स्थल रिपोर्ट (एसडीआर)",
      reportDate: "रिपोर्ट तारीख",
      projectId: "परियोजना आईडी",
      projectName: "परियोजना का नाम",
      weather: "मौसम",
      laborCountOwn: "श्रमिक संख्या (स्वयं)",
      laborCountSubcontractor: "श्रमिक संख्या (उप-ठेकेदार)",
      workCompleted: "कार्य पूरा हुआ",
      workPlanned: "कार्य योजना",
      materialConsumed: "सामग्री खपत",
      delaysIssues: "देर / समस्याएँ",
      photos: "तस्वीरें (कैमरा/गैलरी)",
      submit: "एसडीआर सबमिट करें",
      synced: "सिंक किया गया",
      pending: "ऑफलाइन · सहेजा गया",
      failed: "सिंक विफल",
    },
  };

  const t = (key) => translations[language][key] || translations.en[key];

  const handleSubmit = (e) => {
    e.preventDefault();
    setSyncState("pending");
    console.log("Submitting SDR:", formData);
    setTimeout(() => setSyncState("synced"), 900);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h2 style={{ fontFamily: "var(--mcm-font-display)", fontSize: "1.5rem", fontWeight: 800, margin: 0 }}>
              {t("title")}
            </h2>
            <span className={`mcm-sync-pill mcm-sync-pill--${syncState}`}>
              <span className="mcm-pulse-dot" aria-hidden="true" />
              {t(syncState)}
            </span>
          </div>
          <p style={{ margin: "2px 0 0", fontSize: "0.86rem", color: "var(--mcm-text-muted)" }}>
            US-2.1 — Mobile SDR Form (GA, Must)
          </p>
        </div>

        <div className="mcm-segmented" role="group" aria-label="Language">
          <button
            type="button"
            className={`mcm-segmented-btn ${language === "en" ? "is-selected" : ""}`}
            onClick={() => setLanguage("en")}
          >
            English
          </button>
          <button
            type="button"
            className={`mcm-segmented-btn ${language === "hi" ? "is-selected" : ""}`}
            onClick={() => setLanguage("hi")}
          >
            हिंदी
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="mcm-card">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="mcm-field">
              <label className="mcm-label" htmlFor="report-date">{t("reportDate")}</label>
              <input
                id="report-date"
                type="date"
                className="mcm-input mcm-mono"
                value={formData.reportDate}
                onChange={(e) => setFormData({ ...formData, reportDate: e.target.value })}
                required
              />
            </div>
            <div className="mcm-field">
              <label className="mcm-label" htmlFor="weather">{t("weather")}</label>
              <select
                id="weather"
                className="mcm-select"
                value={formData.weather}
                onChange={(e) => setFormData({ ...formData, weather: e.target.value })}
              >
                <option value="Sunny">Sunny</option>
                <option value="Rainy">Rainy</option>
                <option value="Cloudy">Cloudy</option>
                <option value="Windy">Windy</option>
                <option value="Stormy">Stormy</option>
              </select>
            </div>
            <div className="mcm-field">
              <label className="mcm-label" htmlFor="project-id">{t("projectId")}</label>
              <input
                id="project-id"
                type="text"
                className="mcm-input mcm-mono"
                placeholder="PROJ-001"
                value={formData.projectId}
                onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}
                required
              />
            </div>
            <div className="mcm-field">
              <label className="mcm-label" htmlFor="project-name">{t("projectName")}</label>
              <input
                id="project-name"
                type="text"
                className="mcm-input"
                placeholder="Highway Expansion"
                value={formData.projectName}
                onChange={(e) => setFormData({ ...formData, projectName: e.target.value })}
                required
              />
            </div>
            <div className="mcm-field" style={{ marginBottom: 0 }}>
              <label className="mcm-label" htmlFor="labor-count-own">{t("laborCountOwn")}</label>
              <input
                id="labor-count-own"
                type="number"
                className="mcm-input mcm-currency"
                value={formData.laborCountOwn}
                onChange={(e) => setFormData({ ...formData, laborCountOwn: parseInt(e.target.value, 10) || 0 })}
                required
              />
            </div>
            <div className="mcm-field" style={{ marginBottom: 0 }}>
              <label className="mcm-label" htmlFor="labor-count-subcontractor">{t("laborCountSubcontractor")}</label>
              <input
                id="labor-count-subcontractor"
                type="number"
                className="mcm-input mcm-currency"
                value={formData.laborCountSubcontractor}
                onChange={(e) => setFormData({ ...formData, laborCountSubcontractor: parseInt(e.target.value, 10) || 0 })}
                required
              />
            </div>
          </div>
        </div>

        <div className="mcm-card">
          <div className="mcm-field">
            <label className="mcm-label" htmlFor="work-completed">{t("workCompleted")}</label>
            <textarea
              id="work-completed"
              rows={3}
              className="mcm-textarea"
              value={formData.workCompleted}
              onChange={(e) => setFormData({ ...formData, workCompleted: e.target.value })}
              required
            />
          </div>
          <div className="mcm-field">
            <label className="mcm-label" htmlFor="work-planned">{t("workPlanned")}</label>
            <textarea
              id="work-planned"
              rows={3}
              className="mcm-textarea"
              value={formData.workPlanned}
              onChange={(e) => setFormData({ ...formData, workPlanned: e.target.value })}
              required
            />
          </div>
          <div className="mcm-field">
            <label className="mcm-label" htmlFor="material-consumed">{t("materialConsumed")}</label>
            <textarea
              id="material-consumed"
              rows={2}
              className="mcm-textarea"
              value={formData.materialConsumed}
              onChange={(e) => setFormData({ ...formData, materialConsumed: e.target.value })}
            />
          </div>
          <div className="mcm-field" style={{ marginBottom: 0 }}>
            <label className="mcm-label" htmlFor="delays-issues">{t("delaysIssues")}</label>
            <textarea
              id="delays-issues"
              rows={2}
              className="mcm-textarea"
              value={formData.delaysIssues}
              onChange={(e) => setFormData({ ...formData, delaysIssues: e.target.value })}
            />
          </div>
        </div>

        <div className="mcm-card">
          <label className="mcm-label" htmlFor="photos" style={{ display: "block", marginBottom: 10 }}>
            {t("photos")}
          </label>
          <button
            id="photos"
            type="button"
            className="mcm-dropzone w-full"
            onClick={() => console.log("Capture photo")}
          >
            <div className="flex items-center justify-center gap-2" style={{ fontWeight: 600, fontSize: "0.95rem" }}>
              <Camera size={18} strokeWidth={2} aria-hidden="true" />
              <span>Capture or Upload Site Photo</span>
            </div>
            <div style={{ fontSize: "0.78rem", color: "var(--mcm-text-muted)", marginTop: 4 }}>
              44px+ field-ready tap target · Stored offline until synced
            </div>
          </button>

          {formData.photos.length > 0 && (
            <div className="mcm-photo-strip">
              {formData.photos.map((photo, idx) => (
                <div key={idx} className="mcm-photo-thumb">
                  <img src={photo.data} alt="Site photo" />
                  <button
                    type="button"
                    onClick={() => {
                      const photos = [...formData.photos];
                      photos.splice(idx, 1);
                      setFormData({ ...formData, photos });
                    }}
                    className="mcm-btn mcm-btn-sm"
                    style={{
                      position: "absolute",
                      top: 4,
                      right: 4,
                      minHeight: 24,
                      padding: "0 7px",
                      background: "var(--mcm-danger)",
                      color: "#fff",
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mcm-sticky-mobile-cta">
          <button type="submit" className="mcm-btn mcm-btn-primary w-full">
            {t("submit")}
          </button>
        </div>
      </form>
    </div>
  );
}
