import { useEffect, useState } from "react";
import { Sun, Moon, SunMedium } from "lucide-react";

const MODES = [
  { id: "light", label: "Office", Icon: Sun },
  { id: "dark", label: "Night", Icon: Moon },
  { id: "field-sunlight", label: "Sunlight", Icon: SunMedium },
];

export function ThemeSwitcher() {
  const [theme, setTheme] = useState(() => localStorage.getItem("mcm-theme") || "light");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("mcm-theme", theme);
  }, [theme]);

  return (
    <div className="mcm-segmented" role="group" aria-label="Theme Mode">
      {MODES.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          className={`mcm-segmented-btn ${theme === id ? "is-selected" : ""}`}
          onClick={() => setTheme(id)}
          aria-pressed={theme === id}
        >
          <Icon size={15} strokeWidth={2} aria-hidden="true" />
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
}
