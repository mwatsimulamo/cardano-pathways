import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { getStoredTheme, setThemePreference, type ThemePreference } from "@/app/theme";

export function ThemeToggle() {
  const { t } = useTranslation();
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const update = () => {
      const preference = getStoredTheme();
      const isDark =
        preference === "dark" ||
        (preference === "system" &&
          window.matchMedia("(prefers-color-scheme: dark)").matches);
      setResolvedTheme(isDark ? "dark" : "light");
    };

    update();

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const handleToggle = () => {
    const next: ThemePreference = resolvedTheme === "dark" ? "light" : "dark";
    const applied = setThemePreference(next);
    setResolvedTheme(applied);
  };

  const label =
    resolvedTheme === "dark" ? t("nav.switchToLight") : t("nav.switchToDark");

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={label}
      title={label}
      className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-text-secondary)] hover:border-[var(--color-brand-text)] hover:text-[var(--color-brand-text)]"
    >
      {resolvedTheme === "dark" ? (
        <Sun size={18} aria-hidden="true" />
      ) : (
        <Moon size={18} aria-hidden="true" />
      )}
    </button>
  );
}
