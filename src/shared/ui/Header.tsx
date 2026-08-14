import { Link, useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import { LanguageSwitcher } from "@/shared/ui/LanguageSwitcher";
import { ThemeToggle } from "@/shared/ui/ThemeToggle";
import { WordmarkLink } from "@/shared/ui/Wordmark";

export function Header() {
  const { t } = useTranslation();
  const location = useLocation();
  const isHome = location.pathname === "/";
  const isPathwaysLibrary = location.pathname === "/pathways";
  const isPathwayDetail =
    location.pathname.startsWith("/pathways/") && !isPathwaysLibrary;
  const isFaq = location.pathname === "/faq";
  const isContribute = location.pathname === "/contribute";

  const navLinkClass = (active: boolean) =>
    `site-nav-link min-h-11 inline-flex items-center border-b-2 px-1 no-underline ${
      active
        ? "border-[var(--color-brand)] text-[var(--color-brand)]"
        : "border-transparent text-[var(--color-text-secondary)] hover:text-[var(--color-brand)]"
    }`;

  return (
    <header className="sticky top-0 z-10 border-b border-[var(--color-border)] bg-[var(--color-canvas)]/95 backdrop-blur-sm">
      <div className="layout-page grid grid-cols-[1fr_auto] items-center gap-4 px-4 py-3.5 sm:grid-cols-[1fr_auto_1fr] sm:px-8 sm:py-4">
        <WordmarkLink className="shrink-0 justify-self-start" />
        <nav
          aria-label="Main navigation"
          className="col-span-2 flex flex-wrap items-center justify-start gap-5 sm:col-span-1 sm:justify-center sm:gap-7"
        >
          <Link
            to="/"
            aria-current={isHome ? "page" : undefined}
            className={navLinkClass(isHome)}
          >
            {t("nav.home")}
          </Link>
          <Link
            to="/pathways"
            aria-current={isPathwaysLibrary || isPathwayDetail ? "page" : undefined}
            className={navLinkClass(isPathwaysLibrary || isPathwayDetail)}
          >
            {t("nav.pathways")}
          </Link>
          <Link
            to="/contribute"
            aria-current={isContribute ? "page" : undefined}
            className={navLinkClass(isContribute)}
          >
            {t("nav.contribute")}
          </Link>
        </nav>
        <div className="header-utilities flex items-center justify-end gap-2 sm:gap-2.5">
          <Link
            to="/faq"
            aria-current={isFaq ? "page" : undefined}
            className="header-utility-link site-nav-link type-body inline-flex min-h-11 items-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-canvas)] px-3 text-[var(--color-text-secondary)] no-underline hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]"
          >
            {t("nav.faq")}
          </Link>
          <ThemeToggle />
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
}
