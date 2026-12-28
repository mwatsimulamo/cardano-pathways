import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { HomeScrollReveal } from "@/features/home/HomeScrollReveal";
import { RouteStops, type RouteStop } from "@/shared/ui/RouteStops";
import { Section } from "@/shared/ui/Section";

interface HomeFoundationSectionProps {
  title: string;
  href: string;
  stops: RouteStop[];
}

export function HomeFoundationSection({
  title,
  href,
  stops,
}: HomeFoundationSectionProps) {
  const { t } = useTranslation();

  return (
    <Section variant="canvas" aria-labelledby="home-foundation-heading">
      <div className="layout-page px-4 pb-4 sm:px-8">
        <HomeScrollReveal>
          <div className="home-foundation">
            <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <h2 id="home-foundation-heading" className="home-section-title">
                  {t("home.newToCardanoEyebrow")} {t("home.newToCardanoTitle")}
                </h2>
                <p className="type-lead mt-4 text-white/85">
                  {t("home.newToCardanoDescription")}
                </p>
              </div>
              <Link to={href} className="btn-on-brand shrink-0">
                {title}
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-10 lg:mt-14">
              <RouteStops stops={stops} orientation="horizontal" />
            </div>
          </div>
        </HomeScrollReveal>
      </div>
    </Section>
  );
}
