import type { ResolvedResource, ResolvedStep } from "../../../content/schemas/content";
import { PathwayCallout } from "@/features/pathways/PathwayCallout";
import { PathwayResourcesPanel } from "@/shared/ui/PathwayResourcesPanel";
import {
  parseStepBody,
  splitBold,
  type StepBlock,
} from "@/features/pathways/step-body";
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

function RichText({ text }: { text: string }) {
  return splitBold(text).map((part, index) =>
    part.bold ? <strong key={index}>{part.text}</strong> : part.text,
  );
}

function StepBodyBlock({ block }: { block: StepBlock }) {
  if ("items" in block) {
    const List = block.kind === "bullets" ? "ul" : "ol";
    return (
      <List className="pathway-step-list type-body">
        {block.items.map((item) => (
          <li key={item}>
            <RichText text={item} />
          </li>
        ))}
      </List>
    );
  }

  return (
    <p className="pathway-step-section__paragraph type-body text-[var(--color-text-primary)]">
      <RichText text={block.text} />
    </p>
  );
}

export function PathwayStepReadingContent({
  step,
  resources,
  skipActionCallout = false,
}: PathwayStepReadingContentProps) {
  const blocks = parseStepBody(step.body);
  const isWarning = (block: StepBlock) =>
    block.kind === "warning" ||
    (block.kind === "paragraph" && isSecurityParagraph(block.text));
  const bodyBlocks = blocks.filter((block) => !isWarning(block));
  const warnings = blocks.flatMap((block) =>
    isWarning(block) && "text" in block ? [block.text] : [],
  );
  const insightCallout = resolveInsightCallout(step);
  const actionCallout = skipActionCallout ? null : resolveActionCallout(step);

  return (
    <div className="pathway-step-reading">
      {bodyBlocks.length > 0 ? (
        <div className="pathway-step-reading__body pathway-reading-prose space-y-5">
          {bodyBlocks.map((block, index) => (
            <StepBodyBlock key={index} block={block} />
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

      {warnings.map((text) => (
        <PathwayCallout
          key={text}
          labelKey="pathway.reading.staySafe"
          content={text}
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
