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
}: PathwayPreviewCardProps) {
  return (
    <article className="surface-card overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
      <div className="border-b border-[var(--color-border)] bg-[var(--color-brand-soft)] px-5 py-5 sm:px-6">
        <PathMiniTrack stepCount={stepCount} currentIndex={0} />
      </div>
      <div className="grid lg:grid-cols-[1fr_13rem]">
        <div className="p-5 sm:p-6">
          <h3 className="type-item-title text-[var(--color-text-primary)]">{title}</h3>
          <p className="type-support mt-2 text-[var(--color-text-secondary)]">{description}</p>
          <div className="mt-6">
            <Button to={href}>
              <span className="inline-flex items-center gap-2">
                {actionLabel}
                <ArrowRight size={16} aria-hidden="true" />
              </span>
            </Button>
          </div>
        </div>
        <aside className="border-t border-[var(--color-border)] bg-[var(--color-brand-soft)] p-5 lg:border-t-0 lg:border-l">
          <ul className="space-y-3 p-0 list-none">
            {stats.map((stat) => {
              const Icon = statIcons[stat.icon];
              return (
                <li key={stat.icon} className="flex items-center gap-2.5">
                  <Icon size={16} aria-hidden="true" className="shrink-0 text-[var(--color-brand)]" />
                  <span className="type-support text-[var(--color-text-primary)]">{stat.label}</span>
                </li>
              );
            })}
          </ul>
        </aside>
      </div>
    </article>
  );
}
