import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { siteLinks } from "@/app/site-links";
import { HomeScrollReveal } from "@/features/home/HomeScrollReveal";
import { Section } from "@/shared/ui/Section";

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
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <h2
                id="contribute-heading"
                className="home-section-title text-[var(--color-text-primary)]"
              >
                {t("home.contributeTeaserTitle")}
              </h2>
              <p className="type-lead mt-4 text-[var(--color-text-secondary)]">
                {t("home.contributeTeaserDescription")}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link to="/contribute" className="btn-primary gap-2">
                {t("home.contributeTeaserExploreLink")}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <a
                href={siteLinks.contributingGuide}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                {t("home.contributeTeaserLink")}
              </a>
            </div>
          </div>
        </HomeScrollReveal>
      </div>
    </Section>
  );
}
