import { Lightbulb } from "lucide-react";

interface WhyItMattersBlockProps {
  title: string;
  content: string;
}

export function WhyItMattersBlock({ title, content }: WhyItMattersBlockProps) {
  return (
    <section
      aria-labelledby="why-heading"
      className="mt-10 border-l-2 border-l-[var(--color-brand-text)] pl-5 sm:pl-6"
    >
      <div className="flex items-start gap-3">
        <Lightbulb
          size={20}
          aria-hidden="true"
          className="mt-0.5 shrink-0 text-[var(--color-brand-text)]"
        />
        <div className="min-w-0 flex-1">
          <h3
            id="why-heading"
            className="type-item-title text-[var(--color-text-primary)]"
          >
            {title}
          </h3>
          <p className="pathway-reading-prose type-support mt-2 text-[var(--color-text-secondary)]">
            {content}
          </p>
        </div>
      </div>
    </section>
  );
}
