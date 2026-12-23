import { useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "../../context/useTheme";

const ThemeSwitcher = ({ className = "" }) => {
  const { preference, setThemePreference } = useTheme();
  const [visible, setVisible] = useState(() => {
    try {
      return localStorage.getItem("linkprosoft-theme-prompt-seen") !== "true";
    } catch {
      return true;
    }
  });

  if (!visible) return null;

  const chooseTheme = (value) => {
    setThemePreference(value);
    try {
      localStorage.setItem("linkprosoft-theme-prompt-seen", "true");
    } catch {
      // The selected theme still works for this session.
    }
    setVisible(false);
  };

  const options = [
    { value: "light", label: "Light", Icon: Sun },
    { value: "dark", label: "Dark", Icon: Moon },
    { value: "auto", label: "System", Icon: Monitor },
  ];

  return (
    <aside
      className={`theme-first-visit-popup ${className}`}
      role="dialog"
      aria-modal="false"
      aria-labelledby="theme-popup-title"
    >
      <div className="theme-first-visit-heading">
        <span className="theme-first-visit-label">Appearance</span>
        <h2 id="theme-popup-title">Choose your theme</h2>
      </div>
      <div className="theme-first-visit-options" role="radiogroup" aria-label="Theme preference">
        {options.map(({ value, label, Icon }) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={preference === value}
            className={`theme-first-visit-option ${preference === value ? "is-selected" : ""}`}
            onClick={() => chooseTheme(value)}
          >
            <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </aside>
  );
};

export default ThemeSwitcher;
