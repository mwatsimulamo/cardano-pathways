import type { ResolvedResource, ResolvedStep } from "../../../content/schemas/content";
import { PathwayCallout } from "@/features/pathways/PathwayCallout";
import { PathwayResourcesPanel } from "@/shared/ui/PathwayResourcesPanel";
import {
  isSecurityParagraph,
  resolveActionCallout,
  resolveInsightCallout,
} from "@/features/pathways/resolve-step-callout";

interface PathwayStepReadingContentProps {
  step: ResolvedStep;
  resources: ResolvedResource[];
  skipActionCallout?: boolean;
}

export function PathwayStepReadingContent({
  step,
  resources,
  skipActionCallout = false,
}: PathwayStepReadingContentProps) {
  const paragraphs = step.body.split("\n\n").filter(Boolean);
  const securityParagraphs = paragraphs.filter(isSecurityParagraph);
  const bodyParagraphs = paragraphs.filter(
    (paragraph) => !isSecurityParagraph(paragraph),
  );
  const insightCallout = resolveInsightCallout(step);
  const actionCallout = skipActionCallout ? null : resolveActionCallout(step);

  return (
    <div className="pathway-step-reading">
      {bodyParagraphs.length > 0 ? (
        <div className="pathway-step-reading__body pathway-reading-prose space-y-5">
          {bodyParagraphs.map((paragraph) => (
            <p
              key={paragraph.slice(0, 48)}
              className="pathway-step-section__paragraph type-body text-[var(--color-text-primary)]"
            >
              {paragraph}
            </p>
          ))}
        </div>
      ) : null}

      {insightCallout ? (
        <PathwayCallout
          labelKey={insightCallout.labelKey}
          content={insightCallout.content}
          variant={insightCallout.variant}
        />
      ) : null}

      {securityParagraphs.map((paragraph) => (
        <PathwayCallout
          key={paragraph.slice(0, 48)}
          labelKey="pathway.reading.beforeYouDelegate"
          content={paragraph}
          variant="warning"
        />
      ))}

      {actionCallout ? (
        <PathwayCallout
          labelKey={actionCallout.labelKey}
          content={actionCallout.content}
          variant={actionCallout.variant}
        />
      ) : null}

      <PathwayResourcesPanel
        resources={resources}
        variant="inline"
        headingId={`resources-heading-${step.id}`}
      />
    </div>
  );
}
