import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { Trans, useTranslation } from "react-i18next";
import { HomeHeroBanner } from "@/features/home/HomeHeroBanner";

export function HomeHeroSection() {
  const { t } = useTranslation();

  return (
    <HomeHeroBanner>
      <div className="home-hero-banner__copy" aria-labelledby="home-hero-heading">
        <h1 id="home-hero-heading" className="type-display home-hero-title text-white">
          <Trans
            i18nKey="home.heroTitle"
            components={{
              highlight: <span className="text-[var(--color-accent)]" />,
            }}
          />
        </h1>

        <p className="home-hero-banner__lead mt-5 text-white/90">
          {t("home.heroLead")}
        </p>

        <p className="mt-8">
          <Link
            to="/pathways"
            className="btn-primary inline-flex items-center gap-2 no-underline"
          >
            {t("home.heroExploreCta")}
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </p>
      </div>
    </HomeHeroBanner>
  );
}
