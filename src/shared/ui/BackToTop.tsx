import { ArrowUp } from "lucide-react";
import { useTranslation } from "react-i18next";

export function BackToTop() {
  const { t } = useTranslation();

  function scrollToTop() {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  }

  return (
    <button
      type="button"
      className="back-to-top"
      onClick={scrollToTop}
      aria-label={t("common.backToTop")}
    >
      <ArrowUp size={18} aria-hidden="true" strokeWidth={2.5} />
    </button>
  );
}
