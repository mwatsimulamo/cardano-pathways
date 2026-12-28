import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { usePageMeta } from "@/app/use-page-meta";
import { siteLinks } from "@/app/site-links";
import {
  CONTRIBUTION_AREA_IDS,
  CONTRIBUTION_BENEFIT_IDS,
  HOW_TO_CONTRIBUTE_STEP_IDS,
  contributionAreaLinks,
} from "@/features/contribute/contribute-config";
import { contributeSpotlightEntries } from "@/features/contribute/contribute-spotlight";
import { SectionHeader } from "@/shared/ui/SectionHeader";

const externalLinkClass =
  "inline-flex items-center gap-1.5 font-semibold text-[var(--color-brand-text)] no-underline underline-offset-2 hover:underline";

function ExternalLink({
  href,
  children,
  className,
  showArrow = true,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  showArrow?: boolean;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className ?? externalLinkClass}
    >
      {children}
      {showArrow ? (
        <ArrowRight
          size={14}
          aria-hidden="true"
          className="text-[var(--color-accent)]"
        />
      ) : null}
    </a>
  );
}

export function ContributePage() {
  const { t } = useTranslation();
  usePageMeta(t("contributePage.title"), t("contributePage.intro"));

  return (
    <div className="contribute-page">
      <div className="layout-page px-4 sm:px-8">
        <header className="contribute-intro">
          <h1 className="type-display contribute-intro__title">
            {t("contributePage.title")}
          </h1>
          <p className="type-lead contribute-intro__description">
            {t("contributePage.intro")}
          </p>
        </header>

        <section
          className="contribute-section"
          aria-labelledby="contribute-areas-heading"
        >
          <h2
            id="contribute-areas-heading"
            className="contribute-section__title type-section-title"
          >
            {t("contributePage.areasHeading")}
          </h2>
          <ul className="contribute-areas">
            {CONTRIBUTION_AREA_IDS.map((id) => {
              const links = contributionAreaLinks[id];

              return (
                <li key={id} className="contribute-area">
                  <h3 className="contribute-area__title type-item-title">
                    {t(`contributePage.areas.${id}.title`)}
                  </h3>
                  <p className="contribute-area__description type-support">
                    {t(`contributePage.areas.${id}.description`)}
                  </p>
                  <div className="contribute-area__actions">
                    <ExternalLink href={links.guide}>
                      {t(`contributePage.areas.${id}.guideLink`)}
                    </ExternalLink>
                    <ExternalLink href={links.action}>
                      {t(`contributePage.areas.${id}.actionLink`)}
                    </ExternalLink>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <section
        className="contribute-section contribute-section--how surface-paper"
        aria-labelledby="contribute-how-heading"
      >
        <div className="layout-page home-section px-4 sm:px-8">
          <SectionHeader
            titleId="contribute-how-heading"
            title={t("contributePage.howHeading")}
            wide
            size="large"
          />
          <ol className="mt-14 grid gap-12 p-0 list-none lg:grid-cols-2 lg:gap-x-16 lg:gap-y-14">
            {HOW_TO_CONTRIBUTE_STEP_IDS.map((id, index) => (
              <li
                key={id}
                className="home-how-step grid gap-4 sm:grid-cols-[4.5rem_minmax(0,1fr)] sm:gap-8"
              >
                <span className="home-how-step__number" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0">
                  <h3 className="type-item-title text-[var(--color-text-primary)]">
                    {t(`contributePage.steps.${id}.title`)}
                  </h3>
                  <p className="type-support mt-2 text-[var(--color-text-secondary)]">
                    {t(`contributePage.steps.${id}.description`)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <div className="layout-page px-4 sm:px-8">
        <section
          className="contribute-section contribute-section--benefits"
          aria-labelledby="contribute-benefits-heading"
        >
          <div className="contribute-benefits-layout">
            <header className="contribute-benefits-header">
              <p className="section-eyebrow text-[var(--color-brand-text)]">
                {t("contributePage.benefitsEyebrow")}
              </p>
              <h2
                id="contribute-benefits-heading"
                className="home-section-title mt-2 text-[var(--color-text-primary)]"
              >
                {t("contributePage.benefitsHeading")}
              </h2>
            </header>

            <div className="contribute-benefits-panel">
              <div className="contribute-benefits-lead">
                <p className="type-lead text-[var(--color-text-primary)]">
                  {t("contributePage.benefitsIntro1")}
                </p>
                <p className="type-support mt-4 text-[var(--color-text-secondary)]">
                  {t("contributePage.benefitsIntro2")}
                </p>
              </div>

              <ul className="contribute-benefits">
                {CONTRIBUTION_BENEFIT_IDS.map((id) => (
                  <li key={id} className="contribute-benefit">
                    <h3 className="contribute-benefit__title type-item-title">
                      {t(`contributePage.benefits.${id}.title`)}
                    </h3>
                    <p className="contribute-benefit__description type-support">
                      {t(`contributePage.benefits.${id}.description`)}
                    </p>
                  </li>
                ))}
              </ul>

              <p className="contribute-benefits-note type-meta">
                {t("contributePage.benefitsIntro3")}
              </p>
            </div>
          </div>
        </section>

        <section
          className="contribute-section contribute-section--community"
          aria-labelledby="contribute-community-heading"
        >
          <header className="contribute-community-header">
            <p className="section-eyebrow text-[var(--color-brand-text)]">
              {t("contributePage.communityEyebrow")}
            </p>
            <h2
              id="contribute-community-heading"
              className="home-section-title mt-2 text-[var(--color-text-primary)]"
            >
              {t("contributePage.communityHeading")}
            </h2>
            <p className="type-lead mt-4 text-[var(--color-text-secondary)]">
              {t("contributePage.communityDescription")}
            </p>
          </header>

          <div className="contribute-community-panel">
            <div className="contribute-spotlight">
              <h3 className="contribute-spotlight__title type-label">
                {t("contributePage.communitySpotlightHeading")}
              </h3>
              {contributeSpotlightEntries.length > 0 ? (
                <ul className="contribute-spotlight__list">
                  {contributeSpotlightEntries.map((entry) => (
                    <li key={entry.id} className="contribute-spotlight__item">
                      <p className="contribute-spotlight__contributor type-item-title">
                        {entry.contributorName}
                      </p>
                      <p className="contribute-spotlight__summary type-support">
                        {t(entry.summaryKey)}
                      </p>
                      <p className="contribute-spotlight__meta type-meta">
                        {t(entry.contributionTypeKey)} · {t(entry.relatedLabelKey)}
                      </p>
                      <ExternalLink href={entry.githubUrl}>
                        {t("contributePage.spotlightViewContribution")}
                      </ExternalLink>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="contribute-spotlight__empty type-support">
                  {t("contributePage.communityEmpty")}
                </p>
              )}
            </div>

            <nav
              className="contribute-community-links"
              aria-label={t("contributePage.communityLinksLabel")}
            >
              <ExternalLink
                href={siteLinks.githubContributors}
                className="contribute-community-link"
              >
                {t("contributePage.viewContributors")}
              </ExternalLink>
              <ExternalLink
                href={siteLinks.githubContributions}
                className="contribute-community-link"
              >
                {t("contributePage.viewContributions")}
              </ExternalLink>
              <ExternalLink
                href={siteLinks.githubOpenIssues}
                className="contribute-community-link"
              >
                {t("contributePage.viewOpenIssues")}
              </ExternalLink>
            </nav>
          </div>
        </section>

        <section className="contribute-cta" aria-labelledby="contribute-cta-heading">
          <h2
            id="contribute-cta-heading"
            className="contribute-cta__title type-section-title"
          >
            {t("contributePage.ctaHeading")}
          </h2>
          <p className="contribute-cta__description type-support">
            {t("contributePage.ctaDescription")}
          </p>
          <div className="contribute-cta__actions">
            <a
              href={siteLinks.contributingGuide}
              target="_blank"
              rel="noopener noreferrer"
              className="contribute-cta__primary"
            >
              {t("contributePage.ctaPrimary")}
              <ArrowRight size={16} aria-hidden="true" />
            </a>
            <a
              href={siteLinks.githubRepo}
              target="_blank"
              rel="noopener noreferrer"
              className="contribute-cta__secondary"
            >
              {t("contributePage.ctaSecondary")}
              <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
        </section>
      </div>
    </div>
  );
}
