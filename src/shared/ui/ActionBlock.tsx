import { RotateCw } from "lucide-react";

interface ActionBlockProps {
  title: string;
  action: string;
}

export function ActionBlock({ title, action }: ActionBlockProps) {
  return (
    <section aria-labelledby="action-heading" className="mt-8">
      <h3 id="action-heading" className="type-item-title text-[var(--color-text-primary)]">
        {title}
      </h3>
      <div
        role="note"
        className="surface-card mt-3 flex items-start gap-4 border-l-4 border-l-[var(--color-brand)] p-5"
      >
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-muted)] text-[var(--color-brand)]"
        >
          <RotateCw size={18} />
        </span>
        <p className="type-support m-0 pt-1.5 text-[var(--color-text-primary)]">{action}</p>
      </div>
    </section>
  );
}
