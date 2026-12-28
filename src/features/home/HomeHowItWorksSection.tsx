import { useTranslation } from "react-i18next";
import { HomeScrollReveal } from "@/features/home/HomeScrollReveal";
import { Section } from "@/shared/ui/Section";
import { SectionHeader } from "@/shared/ui/SectionHeader";

const STEP_KEYS = ["goal", "context", "direction", "forward"] as const;

export function HomeHowItWorksSection() {
  const { t } = useTranslation();

  return (
    <Section variant="paper" aria-labelledby="home-how-it-works-heading">
      <div className="layout-page home-section px-4 sm:px-8">
        <HomeScrollReveal>
          <SectionHeader
            titleId="home-how-it-works-heading"
            title={t("home.howItWorksHeading")}
            wide
            size="large"
          />
          <ol className="mt-10 grid list-none gap-8 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {STEP_KEYS.map((key, index) => (
              <li key={key}>
                <span className="home-how-step__number" aria-hidden="true">
                  {index + 1}
                </span>
                <h3 className="type-item-title mt-4 text-[var(--color-text-primary)]">
                  {t(`home.howItWorksSteps.${key}.title`)}
                </h3>
                <p className="type-support mt-2 text-[var(--color-text-secondary)]">
                  {t(`home.howItWorksSteps.${key}.description`)}
                </p>
              </li>
            ))}
          </ol>
        </HomeScrollReveal>
      </div>
    </Section>
  );
}
