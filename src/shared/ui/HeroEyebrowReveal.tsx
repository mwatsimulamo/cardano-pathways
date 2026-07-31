import { useTranslation } from "react-i18next";

export function HeroEyebrowReveal() {
  const { t } = useTranslation();
  const text = t("home.heroEyebrow");

  return (
    <p id="hero-eyebrow" className="hero-eyebrow-reveal" aria-label={text}>
      {text.split("").map((char, index) => (
        <span
          key={index}
          className="hero-eyebrow-reveal__char"
          style={{ animationDelay: `${index * 0.038}s` }}
          aria-hidden="true"
        >
          {char === " " ? "\u00a0" : char}
        </span>
      ))}
    </p>
  );
}
