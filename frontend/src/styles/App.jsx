import { useEffect, useState } from 'react';

export function ThemeSwitcher() {
  const [theme, setTheme] = useState(() => localStorage.getItem('mcm-theme') || 'light');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('mcm-theme', theme);
  }, [theme]);

  return (
    <div className="mcm-segmented" role="group" aria-label="Theme Mode">
      {[
        { id: 'light', label: '☀️ Office' },
        { id: 'dark', label: '🌙 Night' },
        { id: 'field-sunlight', label: '🔆 Sunlight' },
      ].map((mode) => (
        <button
          key={mode.id}
          type="button"
          className={`mcm-segmented-btn ${theme === mode.id ? 'is-selected' : ''}`}
          onClick={() => setTheme(mode.id)}
        >
          {mode.label}
        </button>
      ))}
    </div>
  );
}