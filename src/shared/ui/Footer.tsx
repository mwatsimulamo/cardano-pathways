import { Link } from "react-router";
import { Github, Mail } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Wordmark } from "@/shared/ui/Wordmark";

function SocialPlaceholder({ kind, label }: { kind: "x" | "mail" | "github"; label: string }) {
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

  const linkClass = "type-body text-white/80 no-underline hover:text-white";

  return (
    <footer className="footer-surface relative z-0 mt-auto">
      <div className="footer-links layout-page px-4 pb-12 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.35fr_repeat(3,minmax(0,1fr))] lg:gap-8">
          <div>
            <Wordmark inverted />
            <p className="footer-tagline mt-4 text-white/75">{t("footer.tagline")}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <SocialPlaceholder kind="x" label={t("footer.socialX")} />
              <SocialPlaceholder kind="mail" label={t("footer.socialMail")} />
              <SocialPlaceholder kind="github" label={t("footer.socialGithub")} />
            </div>
          </div>

          <nav aria-label={t("footer.navigateHeading")}>
            <p className="type-meta text-white/55">{t("footer.navigateHeading")}</p>
            <ul className="mt-3 space-y-2 p-0 list-none">
              <li>
                <Link to="/" className={linkClass}>
                  {t("nav.explore")}
                </Link>
              </li>
              <li>
                <Link to="/pathways/explore-cardano" className={linkClass}>
                  {t("nav.pathways")}
                </Link>
              </li>
              <li>
                <Link to="/#contribute" className={linkClass}>
                  {t("nav.contribute")}
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label={t("footer.aboutHeading")}>
            <p className="type-meta text-white/55">{t("footer.aboutHeading")}</p>
            <ul className="mt-3 space-y-2 p-0 list-none">
              <li>
                <Link to="/#contribute" className={linkClass}>
                  {t("footer.openSource")}
                </Link>
              </li>
              <li>
                <Link to="/#contribute" className={linkClass}>
                  {t("nav.contribute")}
                </Link>
              </li>
              <li>
                <span className="type-body text-white/75">{t("footer.reportIssue")}</span>
              </li>
            </ul>
          </nav>

          <nav aria-label={t("footer.legalHeading")}>
            <p className="type-meta text-white/55">{t("footer.legalHeading")}</p>
            <ul className="mt-3 space-y-2 p-0 list-none">
              <li>
                <span className="type-body text-white/75">{t("footer.license")}</span>
              </li>
            </ul>
          </nav>
        </div>

        <div className="footer-legal-notice mt-10 border-t border-white/15 pt-6 text-center">
          <p className="type-support text-white/65">{t("footer.independence")}</p>
          <p className="footer-copyright mt-3 text-white/45">{t("footer.copyright")}</p>
        </div>
      </div>
    </footer>
  );
}
