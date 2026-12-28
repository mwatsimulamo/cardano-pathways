import { ArrowRight } from "lucide-react";
import { Link, useLocation } from "react-router";
import type { LucideIcon } from "lucide-react";

interface GoalDirectionCardProps {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
  goalId: string;
  stepsLabel: string;
}

export function GoalDirectionCard({
  title,
  description,
  href,
  icon: Icon,
  goalId,
  stepsLabel,
}: GoalDirectionCardProps) {
  const location = useLocation();
  const isActive = location.pathname.startsWith(href) && href !== "#";

  return (
    <Link
      to={href}
      aria-current={isActive ? "true" : undefined}
      data-goal-id={goalId}
      className={`group flex h-full flex-col gap-3 rounded-[var(--radius-lg)] px-4 py-5 no-underline transition-colors sm:px-5 ${
        isActive
          ? "bg-[var(--color-brand-soft)] ring-1 ring-[var(--color-brand-text)]"
          : "hover:bg-[var(--color-brand-soft)]"
      } focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-brand-text)]`}
    >
      <span
        aria-hidden="true"
        className={`flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] ${
          isActive
            ? "bg-[var(--color-brand)] text-[var(--color-on-brand)]"
            : "bg-[var(--color-brand-soft)] text-[var(--color-brand-text)] group-hover:bg-[var(--color-brand-muted)]"
        }`}
      >
        <Icon size={20} />
      </span>
      <span className="type-item-title block text-[var(--color-text-primary)]">
        {title}
      </span>
      <span className="type-support block flex-1 text-[var(--color-text-secondary)]">
        {description}
      </span>
      <span className="flex items-center justify-between gap-2 pt-1">
        <span className="type-meta text-[var(--color-text-muted)]">{stepsLabel}</span>
        <ArrowRight
          size={18}
          aria-hidden="true"
          className="text-[var(--color-accent)] transition-transform group-hover:translate-x-0.5"
        />
      </span>
    </Link>
  );
}
