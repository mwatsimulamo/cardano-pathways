import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

/** Homepage hero art. Compressed from public/brand/hero-ecosystem.png (the original asset). */
export const HOME_HERO_ECOSYSTEM_SRC = "/brand/hero-ecosystem.webp";

const IMAGE_WIDTH = 1024;
const IMAGE_HEIGHT = 576;

interface HomeHeroBannerProps {
  children: ReactNode;
}

export function HomeHeroBanner({ children }: HomeHeroBannerProps) {
  const { t } = useTranslation();

  return (
    <section className="home-hero-banner" aria-hidden={false}>
      <img
        src={HOME_HERO_ECOSYSTEM_SRC}
        alt=""
        width={IMAGE_WIDTH}
        height={IMAGE_HEIGHT}
        decoding="async"
        fetchPriority="high"
        className="home-hero-banner__media"
        aria-hidden="true"
      />
      <div className="home-hero-banner__scrim" aria-hidden="true" />
      <p className="sr-only">{t("home.heroEcosystemAlt")}</p>
      <div className="home-hero-banner__content layout-page px-4 sm:px-8">
        {children}
      </div>
    </section>
  );
}
