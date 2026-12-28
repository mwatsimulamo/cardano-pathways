import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { HomeScrollReveal } from "@/features/home/HomeScrollReveal";
import { Section } from "@/shared/ui/Section";

interface HomeFoundationSectionProps {
  title: string;
  description: string;
  href: string;
}

export function HomeFoundationSection({
  title,
  description,
  href,
}: HomeFoundationSectionProps) {
  const { t } = useTranslation();

  return (
    <Section variant="canvas" aria-labelledby="home-foundation-heading">
      <div className="layout-page home-section px-4 sm:px-8">
        <HomeScrollReveal>
          <div className="home-section-intro">
            <p className="section-eyebrow text-[var(--color-brand-text)]">
              {t("home.newToCardanoEyebrow")}
            </p>
            <h2
              id="home-foundation-heading"
              className="home-section-title mt-3 text-[var(--color-text-primary)]"
            >
              {t("home.newToCardanoTitle")}
            </h2>
            <p className="type-lead mt-4 text-[var(--color-text-secondary)]">
              {t("home.newToCardanoDescription")}
            </p>
            <p className="type-support mt-3 text-[var(--color-text-muted)]">
              {description}
            </p>
            <p className="mt-8">
              <Link
                to={href}
                className="inline-flex items-center gap-2 type-body font-bold text-[var(--color-brand-text)] no-underline hover:underline"
              >
                {title}
                <ArrowRight
                  size={16}
                  aria-hidden="true"
                  className="text-[var(--color-accent)]"
                />
              </Link>
            </p>
          </div>
        </HomeScrollReveal>
      </div>
    </Section>
  );
}
