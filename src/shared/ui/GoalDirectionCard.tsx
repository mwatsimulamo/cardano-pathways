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
      className={`surface-card surface-card-link flex h-full flex-col p-6 no-underline shadow-[0_1px_3px_rgba(0,0,0,0.06)] ${
        isActive ? "border-[var(--color-brand)] ring-1 ring-[var(--color-brand)]" : ""
      } focus-visible:border-[var(--color-brand)]`}
    >
      <span
        aria-hidden="true"
        className={`flex h-12 w-12 items-center justify-center rounded-[var(--radius-md)] ${
          isActive
            ? "bg-[var(--color-brand)] text-[var(--color-on-brand)]"
            : "bg-[var(--color-brand-soft)] text-[var(--color-brand)]"
        }`}
      >
        <Icon size={22} />
      </span>
      <span className="type-item-title mt-5 block text-[var(--color-text-primary)]">{title}</span>
      <span className="type-support mt-2 block flex-1 text-[var(--color-text-secondary)]">{description}</span>
      <span className="mt-6 flex items-center justify-between gap-2">
        <span className="type-meta text-[var(--color-brand)]">{stepsLabel}</span>
        <ArrowRight size={18} aria-hidden="true" className="text-[var(--color-brand)]" />
      </span>
    </Link>
  );
}
