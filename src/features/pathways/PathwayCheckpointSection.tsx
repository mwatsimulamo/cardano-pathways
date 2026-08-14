import type { ResolvedPathwayChecklistCheckpoint } from "../../../content/schemas/content";
import { PathwayChecklistCheckpoint } from "@/features/pathways/PathwayChecklistCheckpoint";

interface PathwayCheckpointSectionProps {
  checkpoint: ResolvedPathwayChecklistCheckpoint;
  registerRef: (sectionId: string, node: HTMLElement | null) => void;
  onContinue: () => void;
}

export function PathwayCheckpointSection({
  checkpoint,
  registerRef,
  onContinue,
}: PathwayCheckpointSectionProps) {
  if (checkpoint.type !== "checklist") {
    return null;
  }

  return (
    <PathwayChecklistCheckpoint
      checkpoint={checkpoint}
      registerRef={registerRef}
      onContinue={onContinue}
    />
  );
}
