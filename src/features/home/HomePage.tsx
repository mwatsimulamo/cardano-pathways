import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { usePageMeta } from "@/app/use-page-meta";
import { contentRepository } from "@/integrations/git-content/loader";
import { buildPathwayHref } from "@/domain/pathway-library";
import { HomeHeroSection } from "@/features/home/HomeHeroSection";
import { DiscoverySection } from "@/features/discovery/DiscoverySection";
import {
  HOME_FEATURED_PATHWAY_SLUGS,
  HOME_FOUNDATION_PATHWAY_SLUG,
} from "@/features/home/home-config";
import { PathwayDiscoveryCard } from "@/shared/ui/PathwayDiscoveryCard";
import { HomeHowItWorksSection } from "@/features/home/HomeHowItWorksSection";
import { HomeFoundationSection } from "@/features/home/HomeFoundationSection";
import { HomeDirectionsSection } from "@/features/home/HomeDirectionsSection";
import { HomeContributeTeaser } from "@/features/home/HomeContributeTeaser";
import { HomeScrollReveal } from "@/features/home/HomeScrollReveal";
import { Section } from "@/shared/ui/Section";
import { SectionHeader } from "@/shared/ui/SectionHeader";

export function HomePage() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language;
  usePageMeta(t("site.homeTitle"));

  const libraryEntries = useMemo(
    () => contentRepository.getPathwayLibraryEntries(locale),
    [locale],
  );

  const featuredPathways = useMemo(
    () =>
      HOME_FEATURED_PATHWAY_SLUGS.map((slug) =>
        libraryEntries.find((entry) => entry.pathway.slug === slug),
      ).filter((entry): entry is NonNullable<typeof entry> => entry !== undefined),
    [libraryEntries],
  );

  const foundationEntry = useMemo(
    () =>
      libraryEntries.find(
        (entry) => entry.pathway.slug === HOME_FOUNDATION_PATHWAY_SLUG,
      ),
    [libraryEntries],
  );

  const foundationHref = foundationEntry
    ? buildPathwayHref(
        foundationEntry.pathway,
        contentRepository.resolveDefaultEntryStepId(foundationEntry.pathway.id),
      )
    : `/pathways/${HOME_FOUNDATION_PATHWAY_SLUG}`;

  return (
    <>
      <HomeHeroSection />
      <DiscoverySection />

      <Section variant="canvas" aria-labelledby="home-pathways-heading">
        <div className="layout-page home-section px-4 sm:px-8">
          <HomeScrollReveal>
            <SectionHeader
              titleId="home-pathways-heading"
              title={t("home.explorePathwaysHeading")}
              description={t("home.explorePathwaysDescription")}
              wide
              size="large"
            />
            <ul className="pathways-library-grid mt-14 p-0 list-none">
              {featuredPathways.map((entry) => {
                const href = buildPathwayHref(
                  entry.pathway,
                  contentRepository.resolveDefaultEntryStepId(entry.pathway.id),
                );

                return (
                  <li key={entry.pathway.id} className="min-h-full">
                    <PathwayDiscoveryCard entry={entry} href={href} />
                  </li>
                );
              })}
            </ul>
            <p className="mt-10">
              <Link
                to="/pathways"
                className="inline-flex items-center gap-2 type-body font-semibold text-[var(--color-brand-text)] no-underline hover:underline"
              >
                {t("home.browseAllPathways")}
                <ArrowRight
                  size={16}
                  aria-hidden="true"
                  className="text-[var(--color-accent)]"
                />
              </Link>
            </p>
          </HomeScrollReveal>
        </div>
      </Section>

      <HomeHowItWorksSection />

      {foundationEntry && (
        <HomeFoundationSection
          title={foundationEntry.pathway.title}
          description={foundationEntry.pathway.description}
          href={foundationHref}
        />
      )}

      <HomeDirectionsSection locale={locale} />

      <HomeContributeTeaser />
    </>
  );
}
