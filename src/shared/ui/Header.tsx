import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import { LanguageSwitcher } from "@/shared/ui/LanguageSwitcher";
import { ThemeToggle } from "@/shared/ui/ThemeToggle";
import { WordmarkLink } from "@/shared/ui/Wordmark";

const MOBILE_MENU_ID = "mobile-menu";

export function Header() {
  const { t } = useTranslation();
  const { pathname, key: locationKey } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [locationKey]);

  useEffect(() => {
    if (!menuOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    };

    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  const mainLinks = [
    { to: "/", label: t("nav.home"), active: pathname === "/" },
    {
      to: "/pathways",
      label: t("nav.pathways"),
      active: pathname === "/pathways" || pathname.startsWith("/pathways/"),
    },
    {
      to: "/contribute",
      label: t("nav.contribute"),
      active: pathname === "/contribute",
    },
  ];
  const faqLink = { to: "/faq", label: t("nav.faq"), active: pathname === "/faq" };

  const navLinkClass = (active: boolean) =>
    `site-nav-link min-h-11 inline-flex items-center border-b-2 px-1 no-underline ${
      active
        ? "border-[var(--color-brand-text)] text-[var(--color-brand-text)]"
        : "border-transparent text-[var(--color-text-secondary)] hover:text-[var(--color-brand-text)]"
    }`;

  const mobileLinkClass = (active: boolean) =>
    `site-nav-link flex min-h-12 items-center border-l-2 pl-4 no-underline ${
      active
        ? "border-[var(--color-brand-text)] text-[var(--color-brand-text)]"
        : "border-transparent text-[var(--color-text-secondary)] hover:text-[var(--color-brand-text)]"
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--color-border)] bg-[var(--color-canvas)]/95 backdrop-blur-sm">
      <div className="layout-page flex items-center justify-between gap-4 px-4 py-2.5 sm:px-8 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:py-4">
        <WordmarkLink className="shrink-0 justify-self-start" />

        <nav
          aria-label={t("nav.main")}
          className="hidden items-center justify-center gap-7 lg:flex"
        >
          {mainLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              aria-current={link.active ? "page" : undefined}
              className={navLinkClass(link.active)}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="header-utilities hidden items-center justify-end gap-2.5 lg:flex">
          <Link
            to={faqLink.to}
            aria-current={faqLink.active ? "page" : undefined}
            className="header-utility-link site-nav-link type-body inline-flex min-h-11 items-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-canvas)] px-3 text-[var(--color-text-secondary)] no-underline hover:border-[var(--color-brand-text)] hover:text-[var(--color-brand-text)]"
          >
            {faqLink.label}
          </Link>
          <ThemeToggle />
          <LanguageSwitcher />
        </div>

        <button
          ref={menuButtonRef}
          type="button"
          aria-expanded={menuOpen}
          aria-controls={MOBILE_MENU_ID}
          aria-label={menuOpen ? t("nav.closeMenu") : t("nav.openMenu")}
          onClick={() => setMenuOpen((open) => !open)}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-text-primary)] lg:hidden"
        >
          {menuOpen ? (
            <X size={20} aria-hidden="true" />
          ) : (
            <Menu size={20} aria-hidden="true" />
          )}
        </button>
      </div>

      {menuOpen ? (
        <div
          id={MOBILE_MENU_ID}
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-y border-[var(--color-border)] bg-[var(--color-canvas)] px-4 pt-3 pb-5 shadow-lg sm:px-8 lg:hidden"
        >
          <nav aria-label={t("nav.main")}>
            <ul className="m-0 list-none p-0">
              {[...mainLinks, faqLink].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    aria-current={link.active ? "page" : undefined}
                    className={mobileLinkClass(link.active)}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-4 flex items-center gap-2.5 border-t border-[var(--color-border)] pt-4">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </div>
      ) : null}
    </header>
  );
}
