import { Link } from "react-router";
import { Github, Mail } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Wordmark } from "@/shared/ui/Wordmark";

function SocialPlaceholder({
  kind,
  label,
}: {
  kind: "x" | "mail" | "github";
  label: string;
}) {
  return (
    <span
      aria-label={label}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/70"
    >
      {kind === "github" ? (
        <Github size={16} aria-hidden="true" />
      ) : kind === "mail" ? (
        <Mail size={16} aria-hidden="true" />
      ) : (
        <span className="type-meta font-bold" aria-hidden="true">
          X
        </span>
      )}
    </span>
  );
}

export function Footer() {
  const { t } = useTranslation();

  const linkClass =
    "footer-nav-link type-body text-white/80 no-underline hover:text-white";

  return (
    <footer className="footer-surface relative z-0 mt-auto">
      <div className="footer-links layout-page px-4 sm:px-8">
        <div className="footer-grid">
          <div className="footer-brand">
            <Wordmark inverted />
            <p className="footer-tagline mt-5 text-white/75">{t("footer.tagline")}</p>
          </div>

          <nav aria-label={t("footer.navigateHeading")} className="footer-nav-block">
            <p className="footer-block-heading">{t("footer.navigateHeading")}</p>
            <ul className="footer-nav-list mt-4 space-y-2.5 p-0 list-none">
              <li>
                <Link to="/" className={linkClass}>
                  {t("nav.home")}
                </Link>
              </li>
              <li>
                <Link to="/pathways" className={linkClass}>
                  {t("nav.pathways")}
                </Link>
              </li>
              <li>
                <Link to="/contribute" className={linkClass}>
                  {t("nav.contribute")}
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label={t("footer.aboutHeading")} className="footer-nav-block">
            <p className="footer-block-heading">{t("footer.aboutHeading")}</p>
            <ul className="footer-nav-list mt-4 space-y-2.5 p-0 list-none">
              <li>
                <Link to="/contribute" className={linkClass}>
                  {t("footer.openSource")}
                </Link>
              </li>
              <li>
                <Link to="/contribute" className={linkClass}>
                  {t("nav.contribute")}
                </Link>
              </li>
              <li>
                <span className="type-body text-white/75">
                  {t("footer.reportIssue")}
                </span>
              </li>
            </ul>
          </nav>

          <div className="footer-contact-block">
            <p className="footer-block-heading">{t("footer.contactHeading")}</p>
            <p className="footer-contact-description type-support mt-4 text-white/70">
              {t("footer.contactDescription")}
            </p>
            <div className="footer-contact-social mt-5 flex flex-wrap gap-2.5">
              <SocialPlaceholder kind="x" label={t("footer.socialX")} />
              <SocialPlaceholder kind="mail" label={t("footer.socialMail")} />
              <SocialPlaceholder kind="github" label={t("footer.socialGithub")} />
            </div>
          </div>
        </div>

        <div className="footer-legal-notice mt-8 border-t border-white/15 pt-6 text-center sm:mt-9 sm:pt-7">
          <p className="type-support text-white/65">{t("footer.independence")}</p>
          <p className="footer-copyright mt-3 text-white/45">{t("footer.copyright")}</p>
        </div>
      </div>
    </footer>
  );
}
