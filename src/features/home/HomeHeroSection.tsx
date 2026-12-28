import type { ReactNode } from "react";
import { Trans, useTranslation } from "react-i18next";
import { HomeHeroBanner } from "@/features/home/HomeHeroBanner";

interface HomeHeroSectionProps {
  /** The goal search, which is the main action of the page. */
  children: ReactNode;
}

export function HomeHeroSection({ children }: HomeHeroSectionProps) {
  const { t } = useTranslation();

  return (
    <HomeHeroBanner>
      <div className="home-hero-banner__copy">
        <h1 className="type-display home-hero-title text-white">
          <Trans
            i18nKey="home.heroTitle"
            components={{ highlight: <span className="home-hero-title__highlight" /> }}
          />
        </h1>
        <p className="home-hero-banner__lead mt-5 text-white/90">
          {t("home.heroLead")}
        </p>
        <div className="mt-9">{children}</div>
      </div>
    </HomeHeroBanner>
  );
}
