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
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui";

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
      language: "Language",
      submit: "Submit SDR",
      submitting: "Submitting...",
      offline: "Offline - Saved Locally",
      synced: "Synced",
      syncFailed: "Sync Failed",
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
      language: "भाषा",
      submit: "एसडीआर सबमिट करें",
      submitting: "जमा हो रहा है...",
      offline: "ऑफलाइन - स्थानीय रूप से सहेजा गया",
      synced: "सिंक किया गया",
      syncFailed: "सिंक विफल",
    },
  };

  const t = (key) => translations[language][key] || translations.en[key];

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Submitting SDR:", formData);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight">
            {t("title")}
          </h1>
          <p className="text-sm text-muted-foreground">
            US-2.1 — Mobile SDR Form (GA, Must)
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => setLanguage("en")}
            size="sm"
            variant={language === "en" ? "default" : "outline"}
          >
            English
          </Button>
          <Button
            onClick={() => setLanguage("hi")}
            size="sm"
            variant={language === "hi" ? "default" : "outline"}
          >
            हिंदी
          </Button>
        </div>
      </div>

      <Separator />

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="report-date">{t("reportDate")}</Label>
            <Input
              id="report-date"
              type="date"
              value={formData.reportDate}
              onChange={(e) => setFormData({ ...formData, reportDate: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="weather">{t("weather")}</Label>
            <Select id="weather" value={formData.weather} onValueChange={(e) => setFormData({ ...formData, weather: e.target.value })}>
              <option value="Sunny">Sunny</option>
              <option value="Rainy">Rainy</option>
              <option value="Cloudy">Cloudy</option>
              <option value="Windy">Windy</option>
              <option value="Stormy">Stormy</option>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="project-id">{t("projectId")}</Label>
            <Input
              id="project-id"
              type="text"
              value={formData.projectId}
              onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="project-name">{t("projectName")}</Label>
            <Input
              id="project-name"
              type="text"
              value={formData.projectName}
              onChange={(e) => setFormData({ ...formData, projectName: e.target.value })}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="labor-count-own">{t("laborCountOwn")}</Label>
            <Input
              id="labor-count-own"
              type="number"
              value={formData.laborCountOwn}
              onChange={(e) => setFormData({ ...formData, laborCountOwn: parseInt(e.target.value) || 0 })}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="labor-count-subcontractor">{t("laborCountSubcontractor")}</Label>
            <Input
              id="labor-count-subcontractor"
              type="number"
              value={formData.laborCountSubcontractor}
              onChange={(e) => setFormData({ ...formData, laborCountSubcontractor: parseInt(e.target.value) || 0 })}
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="work-completed">{t("workCompleted")}</Label>
          <textarea
            id="work-completed"
            value={formData.workCompleted}
            onChange={(e) => setFormData({ ...formData, workCompleted: e.target.value })}
            rows="3"
            required
            className="flex h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="work-planned">{t("workPlanned")}</Label>
          <textarea
            id="work-planned"
            value={formData.workPlanned}
            onChange={(e) => setFormData({ ...formData, workPlanned: e.target.value })}
            rows="3"
            required
            className="flex h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="material-consumed">{t("materialConsumed")}</Label>
          <textarea
            id="material-consumed"
            value={formData.materialConsumed}
            onChange={(e) => setFormData({ ...formData, materialConsumed: e.target.value })}
            rows="2"
            className="flex h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="delays-issues">{t("delaysIssues")}</Label>
          <textarea
            id="delays-issues"
            value={formData.delaysIssues}
            onChange={(e) => setFormData({ ...formData, delaysIssues: e.target.value })}
            rows="2"
            className="flex h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="photos">{t("photos")}</Label>
          <div className="flex flex-wrap gap-2">
            {formData.photos.map((photo, idx) => (
              <div key={idx} className="relative flex h-20 w-24 items-center justify-center border border-input rounded-md bg-background">
                <img src={photo.data} alt="Site photo" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => {
                    const photos = [...formData.photos];
                    photos.splice(idx, 1);
                    setFormData({ ...formData, photos });
                  }}
                  className="absolute top-1 right-1 h-5 w-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center"
                >
                  ×
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => console.log("Capture photo")}
              className="flex items-center gap-2 px-3 py-2 border border-dashed border-input rounded-md text-sm font-medium text-primary hover:bg-primary/50"
            >
              📷 Capture Photo
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3 px-6 bg-primary text-on-primary hover:bg-primary/90 rounded-md font-medium text-sm transition-colors"
        >
          {t("submit")}
        </button>
      </form>
    </div>
  );
}
