import { BookOpen, Code, Compass, ExternalLink, Languages, Route } from "lucide-react";
import { Link } from "react-router";
import { Trans, useTranslation } from "react-i18next";
import { contentRepository } from "@/integrations/git-content/loader";
import { siteLinks } from "@/app/site-links";
import { DiscoverySection } from "@/features/discovery/DiscoverySection";
import { GoalDirectionCard } from "@/shared/ui/GoalDirectionCard";
import { PathwayPreviewCard } from "@/shared/ui/PathwayPreviewCard";
import { HeroHowItWorksIcon } from "@/shared/ui/HeroHowItWorksIcon";
import { HeroIllustrationSlot } from "@/shared/ui/illustrations/HeroIllustrationSlot";
import { ContributeIllustration } from "@/shared/ui/illustrations/ContributeIllustration";

const iconMap = {
  Compass,
};

const contributeIcons = {
  pathways: Route,
  resources: BookOpen,
  translations: Languages,
  code: Code,
};

export function HomePage() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language;
  const goals = contentRepository.getGoals(locale);

  const featuredGoal = goals[0];
  const featuredPathway = featuredGoal?.pathwayIds[0]
    ? contentRepository.getPathway(featuredGoal.pathwayIds[0], locale)
    : undefined;
  const featuredStepCount = featuredPathway
    ? contentRepository.getPathwaySteps(featuredPathway.id, locale).length
    : 0;

  const pathwayStats = featuredPathway
    ? [
        { icon: "steps" as const, label: t("home.pathwayStatSteps", { count: featuredStepCount }) },
        { icon: "resources" as const, label: t("home.pathwayStatGuided") },
        { icon: "reviewed" as const, label: t("home.pathwayStatReviewed") },
        { icon: "community" as const, label: t("home.pathwayStatCommunity") },
      ]
    : [];

  const goalsSlot = (
    <>
      <ul className="grid gap-5 p-0 list-none sm:grid-cols-2 lg:grid-cols-3">
        {goals.map((goal) => {
          const Icon = iconMap[goal.icon as keyof typeof iconMap] ?? Compass;
          const pathwaySlug = goal.pathwayIds[0];
          const stepCount = pathwaySlug
            ? contentRepository.getPathwaySteps(
                contentRepository.getPathway(pathwaySlug, locale)?.id ?? "",
                locale,
              ).length
            : 0;

          return (
            <li key={goal.id} className="min-h-full">
              <GoalDirectionCard
                goalId={goal.id}
                title={goal.title}
                description={goal.description}
                href={pathwaySlug ? `/pathways/${pathwaySlug}` : "#"}
                icon={Icon}
                stepsLabel={t("home.stepsLabel", { count: stepCount })}
              />
            </li>
          );
        })}
      </ul>

      {featuredPathway && (
        <PathwayPreviewCard
          title={featuredPathway.title}
          description={featuredPathway.description}
          href={`/pathways/${featuredPathway.slug}`}
          stepCount={featuredStepCount}
          actionLabel={t("home.beginPathway")}
          stats={pathwayStats}
        />
      )}
    </>
  );

  return (
    <>
      <section aria-labelledby="hero-heading" className="surface-canvas">
        <div className="layout-page page-section px-4 sm:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-10 xl:gap-12">
            <div>
              <h1
                id="hero-heading"
                className="type-display text-balance text-[var(--color-text-primary)]"
              >
                {t("home.introTitleLead")}{" "}
                <span className="text-accent">{t("home.introTitleHighlight")}</span>
              </h1>
              <p className="hero-description mt-4 max-w-lg text-[var(--color-text-secondary)]">
                <Trans
                  i18nKey="home.heroDescription"
                  components={{
                    bold: <strong className="font-bold text-[var(--color-text-primary)]" />,
                  }}
                />
              </p>
              <p className="mt-8">
                <Link
                  to="#discovery-heading"
                  className="inline-flex items-center gap-2.5 type-body font-bold text-[var(--color-text-primary)] no-underline hover:underline"
                >
                  <HeroHowItWorksIcon />
                  {t("home.howItWorks")}
                </Link>
              </p>
            </div>
            <div className="flex w-full min-w-0 justify-center lg:justify-end">
              <HeroIllustrationSlot />
            </div>
          </div>
        </div>
      </section>

      <DiscoverySection goalsSlot={goalsSlot} />

      <section
        id="contribute"
        tabIndex={-1}
        aria-labelledby="contribute-heading"
        className="surface-paper scroll-mt-[5.5rem] border-t border-[var(--color-border)]"
      >
        <div className="layout-page page-section px-4 sm:px-8">
          <div className="surface-card grid items-center gap-10 p-6 sm:p-8 lg:grid-cols-2 lg:gap-14">
            <div>
              <h2 id="contribute-heading" className="type-section-title text-[var(--color-text-primary)]">
                {t("home.contributeTitle")}
              </h2>
              <p className="type-support mt-3 max-w-lg text-[var(--color-text-secondary)]">
                {t("home.contributeDescription")}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                {(
                  [
                    ["pathways", t("home.contributePathwaysLong")],
                    ["resources", t("home.contributeResourcesLong")],
                    ["translations", t("home.contributeTranslationsLong")],
                    ["code", t("home.contributeCodeLong")],
                  ] as const
                ).map(([key, label]) => {
                  const Icon = contributeIcons[key];
                  return (
                    <span key={key} className="chip">
                      <Icon size={16} aria-hidden="true" className="text-[var(--color-brand)]" />
                      {label}
                    </span>
                  );
                })}
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={siteLinks.contributingGuide}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-accent-outline inline-flex items-center gap-2 no-underline"
                >
                  {t("home.contributeGithub")}
                  <ExternalLink size={16} aria-hidden="true" />
                </a>
                <a
                  href={siteLinks.githubRepo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary inline-flex items-center gap-2 no-underline"
                >
                  {t("home.contributeOpenRepo")}
                  <ExternalLink size={16} aria-hidden="true" />
                </a>
              </div>
              <p className="type-support mt-3 text-[var(--color-text-muted)]">{t("home.contributeAction")}</p>
            </div>
            <div className="hidden sm:block">
              <ContributeIllustration />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
