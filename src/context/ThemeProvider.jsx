import { useCallback, useLayoutEffect, useMemo, useState } from "react";
import { ThemeContext } from "./themeContext";

const STORAGE_KEY = "linkprosoft-theme-preference";

export const ThemeProvider = ({ children }) => {
  const [preference, setPreference] = useState("light");

  const setThemePreference = useCallback((next) => {
    if (next !== "light") return;
    setPreference(next);
    try { localStorage.setItem(STORAGE_KEY, next); } catch { /* Storage may be unavailable. */ }
  }, []);

  const resolvedTheme = "light";
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme;
    document.documentElement.style.colorScheme = resolvedTheme;
  }, [resolvedTheme]);

  const value = useMemo(() => ({ preference, resolvedTheme, setThemePreference }), [preference, resolvedTheme, setThemePreference]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};
