import { Link } from "react-router";
import type { ResolvedStep } from "../../../content/schemas/content";

interface PathwayStepNavProps {
  steps: ResolvedStep[];
  currentStepId: string;
  pathwaySlug: string;
}

export function PathwayStepNav({
  steps,
  currentStepId,
  pathwaySlug,
}: PathwayStepNavProps) {
  const currentIndex = steps.findIndex((step) => step.id === currentStepId);

  return (
    <nav aria-label="Pathway steps">
      <ol className="space-y-0.5 p-0 list-none">
        {steps.map((step, index) => {
          const isActive = step.id === currentStepId;
          const isPast = index < currentIndex;

          return (
            <li key={step.id}>
              <Link
                to={`/pathways/${pathwaySlug}/${step.id}`}
                aria-current={isActive ? "step" : undefined}
                className={`flex items-start gap-3 rounded-[var(--radius-md)] px-2 py-2 no-underline ${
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
                      : isPast
                        ? "border border-[var(--color-brand-text)] text-[var(--color-brand-text)]"
                        : "border border-[var(--color-border)] text-[var(--color-text-muted)]"
                  }`}
                >
                  {index + 1}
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
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
