import type { ResolvedStep } from "../../../content/schemas/content";

interface PathwayScrollNavProps {
  steps: ResolvedStep[];
  activeSectionId: string;
  onSelect: (sectionId: string) => void;
  showOverview?: boolean;
  overviewLabel?: string;
}

export function PathwayScrollNav({
  steps,
  activeSectionId,
  onSelect,
  showOverview = false,
  overviewLabel = "Overview",
}: PathwayScrollNavProps) {
  return (
    <nav aria-label="Pathway sections">
      <ol className="space-y-0.5 p-0 list-none">
        {showOverview ? (
          <li>
            <button
              type="button"
              onClick={() => onSelect("overview")}
              aria-current={activeSectionId === "overview" ? "location" : undefined}
              className={`flex w-full items-start gap-3 rounded-[var(--radius-md)] px-2 py-2 text-left ${
                activeSectionId === "overview"
                  ? "bg-[var(--color-brand-soft)]"
                  : "hover:bg-[var(--color-paper)]"
              }`}
            >
              <span
                aria-hidden="true"
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  activeSectionId === "overview"
                    ? "bg-[var(--color-brand)] text-[var(--color-on-brand)]"
                    : "border border-[var(--color-border)] text-[var(--color-text-muted)]"
                }`}
              >
                ·
              </span>
              <span
                className={`type-support pt-0.5 ${
                  activeSectionId === "overview"
                    ? "font-bold text-[var(--color-brand-text)]"
                    : "text-[var(--color-text-primary)]"
                }`}
              >
                {overviewLabel}
              </span>
            </button>
          </li>
        ) : null}
        {steps.map((step, index) => {
          const isActive = step.id === activeSectionId;

          return (
            <li key={step.id}>
              <button
                type="button"
                onClick={() => onSelect(step.id)}
                aria-current={isActive ? "location" : undefined}
                className={`flex w-full items-start gap-3 rounded-[var(--radius-md)] px-2 py-2 text-left ${
                  isActive
                    ? "bg-[var(--color-brand-soft)]"
                    : "hover:bg-[var(--color-paper)]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    isActive
                      ? "bg-[var(--color-brand)] text-[var(--color-on-brand)]"
                      : "border border-[var(--color-border)] text-[var(--color-text-muted)]"
                  }`}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span
                  className={`type-support pt-0.5 ${
                    isActive
                      ? "font-bold text-[var(--color-brand-text)]"
                      : "text-[var(--color-text-primary)]"
                  }`}
                >
                  {step.title}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
