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
          <ol className="mt-14 grid gap-12 p-0 list-none lg:grid-cols-2 lg:gap-x-16 lg:gap-y-14">
            {STEP_KEYS.map((key, index) => (
              <li
                key={key}
                className="home-how-step grid gap-4 sm:grid-cols-[4.5rem_minmax(0,1fr)] sm:gap-8"
              >
                <span className="home-how-step__number" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0">
                  <h3 className="type-item-title text-[var(--color-text-primary)]">
                    {t(`home.howItWorksSteps.${key}.title`)}
                  </h3>
                  <p className="type-support mt-2 text-[var(--color-text-secondary)]">
                    {t(`home.howItWorksSteps.${key}.description`)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </HomeScrollReveal>
      </div>
    </Section>
  );
}
