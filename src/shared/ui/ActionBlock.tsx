import { ArrowRight } from "lucide-react";

interface ActionBlockProps {
  title: string;
  action: string;
}

export function ActionBlock({ title, action }: ActionBlockProps) {
  return (
    <section aria-labelledby="action-heading" className="mt-10">
      <h3
        id="action-heading"
        className="type-item-title text-[var(--color-text-primary)]"
      >
        {title}
      </h3>
      <div
        role="note"
        className="mt-4 flex items-start gap-4 rounded-[var(--radius-lg)] bg-[var(--color-paper)] px-5 py-5 sm:px-6"
      >
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand)] text-[var(--color-on-brand)]"
        >
          <ArrowRight size={18} />
        </span>
        <p className="type-body m-0 pt-1.5 font-medium text-[var(--color-text-primary)] pathway-reading-prose">
          {action}
        </p>
      </div>
    </section>
  );
}
