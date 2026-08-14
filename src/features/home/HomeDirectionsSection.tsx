import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { contentRepository } from "@/integrations/git-content/loader";
import { HomeDirectionCard } from "@/features/home/HomeDirectionCard";
import { HomeScrollReveal } from "@/features/home/HomeScrollReveal";
import { Section } from "@/shared/ui/Section";
import { SectionHeader } from "@/shared/ui/SectionHeader";

interface HomeDirectionsSectionProps {
  locale: string;
}

export function HomeDirectionsSection({ locale }: HomeDirectionsSectionProps) {
  const { t } = useTranslation();
  const directionLabels = contentRepository.getDirectionLabels(locale);
  const directions = contentRepository.getDirections();

  const pathwayCountByDirection = useMemo(() => {
    const counts = new Map<string, number>();
    for (const entry of contentRepository.getPathwayLibraryEntries(locale)) {
      for (const directionId of entry.directionIds) {
        counts.set(directionId, (counts.get(directionId) ?? 0) + 1);
      }
    }
    return counts;
  }, [locale]);

  return (
    <Section variant="paper" aria-labelledby="home-directions-heading">
      <div className="layout-page home-section px-4 sm:px-8">
        <HomeScrollReveal>
          <SectionHeader
            titleId="home-directions-heading"
            title={t("home.findDirectionHeading")}
            description={t("home.findDirectionDescription")}
            wide
            size="large"
          />
          <ul className="mt-12 grid gap-4 p-0 list-none sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {directions.map((direction) => {
              const label = directionLabels[direction.id];
              if (!label) return null;

              return (
                <li key={direction.id} className="min-h-full">
                  <HomeDirectionCard
                    directionId={direction.id}
                    title={label.title}
                    description={label.shortDescription}
                    pathwayCount={pathwayCountByDirection.get(direction.id) ?? 0}
                    hasEcosystemRoute={
                      contentRepository.resolveDirectionResourceIds(direction.id)
                        .length > 0
                    }
                  />
                </li>
              );
            })}
          </ul>
        </HomeScrollReveal>
      </div>
    </Section>
  );
}
