import { useTranslation } from "react-i18next";
import { Link } from "react-router";

interface InterpretationFallbackPanelProps {
  onOpenGuided: () => void;
  onTryAgain: () => void;
}

export function InterpretationFallbackPanel({
  onOpenGuided,
  onTryAgain,
}: InterpretationFallbackPanelProps) {
  const { t } = useTranslation();

  return (
    <div
      className="discovery-panel"
      role="region"
      aria-live="polite"
      aria-labelledby="discovery-unavailable-title"
    >
      <h3
        id="discovery-unavailable-title"
        className="type-body font-bold text-[var(--color-text-primary)]"
      >
        {t("discovery.interpretationUnavailableTitle")}
      </h3>
      <p className="type-body mt-2 text-[var(--color-text-secondary)]">
        {t("discovery.interpretationUnavailableBody")}
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" className="btn-primary" onClick={onOpenGuided}>
          {t("discovery.openGuided")}
        </button>
        <button type="button" className="btn-secondary" onClick={onTryAgain}>
          {t("discovery.tryAnotherGoal")}
        </button>
        <Link to="/pathways" className="btn-secondary inline-flex">
          {t("pathwayLibrary.browseAllPathways")}
        </Link>
      </div>
    </div>
  );
}
