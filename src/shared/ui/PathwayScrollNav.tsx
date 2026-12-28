import type { ResolvedStep } from "../../../content/schemas/content";

interface PathwayScrollNavProps {
  steps: ResolvedStep[];
  activeSectionId: string;
  onSelect: (sectionId: string) => void;
  showOverview?: boolean;
  overviewLabel?: string;
}

/** Pathway sections drawn as a route; the stops already passed are filled in. */
export function PathwayScrollNav({
  steps,
  activeSectionId,
  onSelect,
  showOverview = false,
  overviewLabel = "Overview",
}: PathwayScrollNavProps) {
  const sections = [
    ...(showOverview ? [{ id: "overview", title: overviewLabel }] : []),
    ...steps.map((step) => ({ id: step.id, title: step.title })),
  ];
  const activeIndex = sections.findIndex((section) => section.id === activeSectionId);

  return (
    <nav aria-label="Pathway sections">
      <ol className="route-nav">
        {sections.map((section, index) => (
          <li
            key={section.id}
            className={`route-nav__stop ${index < activeIndex ? "route-nav__stop--passed" : ""}`}
          >
            <button
              type="button"
              onClick={() => onSelect(section.id)}
              aria-current={index === activeIndex ? "location" : undefined}
              className="route-nav__button"
            >
              {section.title}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
