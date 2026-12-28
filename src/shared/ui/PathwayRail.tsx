import { Link } from "react-router";
import type { ResolvedStep } from "../../../content/schemas/content";

interface PathwayRailProps {
  steps: ResolvedStep[];
  currentStepId: string;
  pathwaySlug: string;
  orientation?: "horizontal" | "vertical";
}

export function PathwayRail({
  steps,
  currentStepId,
  pathwaySlug,
  orientation = "horizontal",
}: PathwayRailProps) {
  const currentIndex = steps.findIndex((step) => step.id === currentStepId);
  const isVertical = orientation === "vertical";

  return (
    <nav
      aria-label="Pathway progress"
      className={isVertical ? "py-2" : "mb-2 overflow-x-auto pb-2"}
    >
      <ol
        className={`flex p-0 list-none ${isVertical ? "flex-col items-start gap-0" : "min-w-min items-center"}`}
      >
        {steps.map((step, index) => {
          const isActive = step.id === currentStepId;
          const isPast = index < currentIndex;

          return (
            <li
              key={step.id}
              className={`flex ${isVertical ? "flex-col items-start" : "flex-row items-center"}`}
            >
              {index > 0 && (
                <span
                  aria-hidden="true"
                  className={
                    isVertical
                      ? `ml-[1.0625rem] h-6 w-0.5 ${isPast || isActive ? "bg-[var(--color-brand)]" : "bg-[var(--color-border)]"}`
                      : `mx-1 h-1 w-8 sm:w-10 ${isPast || isActive ? "bg-[var(--color-brand)]" : "bg-[var(--color-border)]"}`
                  }
                />
              )}
              <Link
                to={`/pathways/${pathwaySlug}/${step.id}`}
                aria-current={isActive ? "step" : undefined}
                aria-label={`Step ${index + 1}${isActive ? ", current" : isPast ? ", completed" : ""}`}
                className={`flex shrink-0 items-center justify-center rounded-full font-bold no-underline transition-colors ${
                  isVertical ? "h-9 w-9 text-sm" : "h-9 w-9 text-xs"
                } ${
                  isActive
                    ? "bg-[var(--color-brand)] text-[var(--color-on-brand)] ring-2 ring-[var(--color-brand-muted)]"
                    : isPast
                      ? "border-2 border-[var(--color-brand-text)] bg-[var(--color-canvas)] text-[var(--color-brand-text)]"
                      : "border-2 border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-text-muted)] hover:border-[var(--color-brand-text)]"
                }`}
              >
                {index + 1}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
