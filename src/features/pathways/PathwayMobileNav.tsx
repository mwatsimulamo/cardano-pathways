import { ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { ResolvedStep } from "../../../content/schemas/content";
import { PathwayScrollNav } from "@/shared/ui/PathwayScrollNav";

interface PathwayMobileNavProps {
  steps: ResolvedStep[];
  activeSectionId: string;
  activeIndex: number;
  open: boolean;
  onToggle: () => void;
  onSelect: (sectionId: string) => void;
}

export function PathwayMobileNav({
  steps,
  activeSectionId,
  activeIndex,
  open,
  onToggle,
  onSelect,
}: PathwayMobileNavProps) {
  const { t } = useTranslation();
  const activeStep = steps[activeIndex];
  const activeTitle =
    activeSectionId === "overview"
      ? t("pathway.reading.pathwayOverview")
      : activeStep?.title;

  return (
    <div className="pathway-mobile-nav lg:hidden">
      <button
        type="button"
        className="pathway-mobile-nav__trigger"
        aria-expanded={open}
        aria-controls="pathway-mobile-nav-panel"
        onClick={onToggle}
      >
        {activeSectionId !== "overview" ? (
          <span className="pathway-mobile-nav__label">
            {t("pathway.reading.currentSectionShort", {
              current: activeIndex + 1,
              total: steps.length,
            })}
          </span>
        ) : null}
        <span className="pathway-mobile-nav__title">{activeTitle}</span>
        <ChevronDown
          size={18}
          aria-hidden="true"
          className={`pathway-mobile-nav__chevron ${open ? "pathway-mobile-nav__chevron--open" : ""}`}
        />
      </button>

      {open ? (
        <div id="pathway-mobile-nav-panel" className="pathway-mobile-nav__panel">
          <PathwayScrollNav
            steps={steps}
            activeSectionId={activeSectionId}
            showOverview
            overviewLabel={t("pathway.reading.pathwayOverview")}
            onSelect={(sectionId) => {
              onSelect(sectionId);
              onToggle();
            }}
          />
        </div>
      ) : null}
    </div>
  );
}
