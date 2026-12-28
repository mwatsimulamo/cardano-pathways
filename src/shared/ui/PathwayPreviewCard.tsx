import { ArrowRight, BookOpen, ListOrdered, ShieldCheck, Users } from "lucide-react";
import { Button } from "@/shared/ui/Button";
import { PathMiniTrack } from "@/shared/ui/PathMiniTrack";

interface PathwayStat {
  icon: "steps" | "resources" | "reviewed" | "community";
  label: string;
}

interface PathwayPreviewCardProps {
  title: string;
  description: string;
  href: string;
  stepCount: number;
  actionLabel: string;
  stats: PathwayStat[];
  eyebrow?: string;
}

const statIcons = {
  steps: ListOrdered,
  resources: BookOpen,
  reviewed: ShieldCheck,
  community: Users,
};

export function PathwayPreviewCard({
  title,
  description,
  href,
  stepCount,
  actionLabel,
  stats,
  eyebrow,
}: PathwayPreviewCardProps) {
  return (
    <article className="home-foundation-preview border-t border-[var(--color-border)] pt-14">
      {eyebrow ? (
        <p className="section-eyebrow text-[var(--color-brand-text)]">{eyebrow}</p>
      ) : null}
      <div className={eyebrow ? "mt-5" : ""}>
        <PathMiniTrack stepCount={stepCount} currentIndex={0} />
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start lg:gap-16">
        <div className="max-w-2xl">
          <h3 className="type-section-title text-[var(--color-text-primary)]">
            {title}
          </h3>
          <p className="type-support mt-4 text-[var(--color-text-secondary)]">
            {description}
          </p>
          <div className="mt-8">
            <Button to={href}>
              <span className="inline-flex items-center gap-2">
                {actionLabel}
                <ArrowRight size={16} aria-hidden="true" />
              </span>
            </Button>
          </div>
        </div>

        <ul className="grid gap-3 p-0 list-none sm:grid-cols-2 lg:grid-cols-1 lg:min-w-[12rem]">
          {stats.map((stat) => {
            const Icon = statIcons[stat.icon];
            return (
              <li key={stat.icon} className="flex items-center gap-2.5">
                <Icon
                  size={16}
                  aria-hidden="true"
                  className="shrink-0 text-[var(--color-brand-text)]"
                />
                <span className="type-support text-[var(--color-text-primary)]">
                  {stat.label}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </article>
  );
}
