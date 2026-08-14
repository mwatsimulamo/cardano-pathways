export type ThemePreference = "light" | "dark" | "system";

const STORAGE_KEY = "cardano-pathways-theme";

export function getStoredTheme(): ThemePreference {
  if (typeof window === "undefined") {
    return "system";
  }

  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === "light" || stored === "dark" || stored === "system") {
    return stored;
  }

  return "system";
}

export function resolveTheme(preference: ThemePreference): "light" | "dark" {
  if (preference === "system") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  return preference;
}

export function applyTheme(preference: ThemePreference): "light" | "dark" {
  const resolved = resolveTheme(preference);
  document.documentElement.setAttribute("data-theme", resolved);
  document.documentElement.style.colorScheme = resolved;
  return resolved;
}

export function setThemePreference(preference: ThemePreference): "light" | "dark" {
  localStorage.setItem(STORAGE_KEY, preference);
  return applyTheme(preference);
}

export function initTheme(): "light" | "dark" {
  return applyTheme(getStoredTheme());
}

export function toggleTheme(): "light" | "dark" {
  const current =
    document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  return setThemePreference(current === "dark" ? "light" : "dark");
}
