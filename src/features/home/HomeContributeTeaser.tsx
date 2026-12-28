import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { siteLinks } from "@/app/site-links";
import { HomeScrollReveal } from "@/features/home/HomeScrollReveal";
import { Section } from "@/shared/ui/Section";

const actionLinkClass =
  "inline-flex items-center gap-2 type-body font-bold text-[var(--color-brand-text)] no-underline hover:underline";

export function HomeContributeTeaser() {
  const { t } = useTranslation();

  return (
    <Section
      id="contribute"
      variant="canvas"
      scrollMargin
      tabIndex={-1}
      aria-labelledby="contribute-heading"
      className="home-contribute-section"
    >
      <div className="layout-page home-section px-4 sm:px-8">
        <HomeScrollReveal>
          <div className="home-section-intro border-t border-[var(--color-border)] pt-12">
            <p className="section-eyebrow text-[var(--color-brand-text)]">
              {t("home.contributeTeaserEyebrow")}
            </p>
            <h2
              id="contribute-heading"
              className="home-section-title mt-3 text-[var(--color-text-primary)]"
            >
              {t("home.contributeTeaserTitle")}
            </h2>
            <p className="type-lead mt-4 text-[var(--color-text-secondary)]">
              {t("home.contributeTeaserDescription")}
            </p>
            <div className="home-contribute-actions mt-6 flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:gap-x-6">
              <a
                href={siteLinks.contributingGuide}
                target="_blank"
                rel="noopener noreferrer"
                className={actionLinkClass}
              >
                {t("home.contributeTeaserLink")}
                <ArrowRight
                  size={16}
                  aria-hidden="true"
                  className="text-[var(--color-accent)]"
                />
              </a>
              <Link to="/contribute" className={actionLinkClass}>
                {t("home.contributeTeaserExploreLink")}
                <ArrowRight
                  size={16}
                  aria-hidden="true"
                  className="text-[var(--color-accent)]"
                />
              </Link>
            </div>
          </div>
        </HomeScrollReveal>
      </div>
    </Section>
  );
}
