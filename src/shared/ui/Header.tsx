import { Link, useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import { LanguageSwitcher } from "@/shared/ui/LanguageSwitcher";
import { ThemeToggle } from "@/shared/ui/ThemeToggle";
import { WordmarkLink } from "@/shared/ui/Wordmark";

export function Header() {
  const { t } = useTranslation();
  const location = useLocation();
  const isHome = location.pathname === "/";
  const isPathway = location.pathname.startsWith("/pathways");

  const navLinkClass = (active: boolean) =>
    `min-h-11 inline-flex items-center border-b-2 px-1 text-[0.8125rem] font-bold uppercase tracking-[0.08em] no-underline ${
      active
        ? "border-[var(--color-brand)] text-[var(--color-brand)]"
        : "border-transparent text-[var(--color-text-secondary)] hover:text-[var(--color-brand)]"
    }`;

  return (
    <header className="sticky top-0 z-10 border-b border-[var(--color-border)] bg-[var(--color-canvas)]">
      <div className="layout-page grid grid-cols-[1fr_auto] items-center gap-4 px-4 py-4 sm:grid-cols-[1fr_auto_1fr] sm:px-8">
        <WordmarkLink className="shrink-0 justify-self-start" />
        <nav
          aria-label="Main navigation"
          className="col-span-2 flex flex-wrap items-center justify-start gap-5 sm:col-span-1 sm:justify-center sm:gap-7"
        >
          <Link to="/" aria-current={isHome ? "page" : undefined} className={navLinkClass(isHome)}>
            {t("nav.explore")}
          </Link>
          <Link
            to="/pathways/explore-cardano"
            aria-current={isPathway ? "page" : undefined}
            className={navLinkClass(isPathway)}
          >
            {t("nav.pathways")}
          </Link>
          <Link to="/#contribute" className={navLinkClass(false)}>
            {t("nav.contribute")}
          </Link>
        </nav>
        <div className="flex items-center justify-end gap-2 sm:gap-3">
          <ThemeToggle />
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
}
