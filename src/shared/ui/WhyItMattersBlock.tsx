import { Lightbulb } from "lucide-react";

interface WhyItMattersBlockProps {
  title: string;
  content: string;
}

export function WhyItMattersBlock({ title, content }: WhyItMattersBlockProps) {
  return (
    <section
      aria-labelledby="why-heading"
      className="mt-8 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-brand-soft)] p-5 sm:p-6"
    >
      <div className="flex items-start gap-3">
        <Lightbulb size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--color-brand)]" />
        <div>
          <h3 id="why-heading" className="type-item-title text-[var(--color-text-primary)]">
            {title}
          </h3>
          <p className="type-support mt-2 text-[var(--color-text-secondary)]">{content}</p>
        </div>
      </div>
    </section>
  );
}
