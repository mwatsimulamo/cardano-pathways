import type { InterpretationResult } from "../../../content/schemas/interpretation";
import { resolveDirectionIdForInterpretation } from "./normalize-interpretation";

/**
 * Returns an i18n key (under discovery.interpretation.*) for deterministic UI copy.
 */
export function getInterpretationSummaryKey(
  result: InterpretationResult,
): string | null {
  if (result.nonCardano || result.ambiguous || result.needsClarification) {
    return null;
  }

  const directionId = resolveDirectionIdForInterpretation(result);
  const intentId = result.intentId;

  if (
    result.devExperience === "web2" &&
    (intentId === "build" || directionId === "build")
  ) {
    return "discovery.interpretation.buildWeb2";
  }

  if (
    result.devExperience === "cardano" &&
    result.specializationTrack === "smart-contracts"
  ) {
    return "discovery.interpretation.buildCardanoSmartContracts";
  }

  if (
    result.devExperience === "cardano" &&
    (intentId === "build" || directionId === "build")
  ) {
    return "discovery.interpretation.buildCardano";
  }

  if (intentId === "staking" && result.familiarity === "user") {
    return "discovery.interpretation.stakeUser";
  }

  if (intentId === "staking" && result.familiarity === "new") {
    return "discovery.interpretation.stakeNew";
  }

  if (intentId === "governance" || directionId === "govern") {
    return "discovery.interpretation.govern";
  }

  if (result.roleId === "content-creator") {
    return "discovery.interpretation.contentCreator";
  }

  if (intentId === "understand" || directionId === "learn") {
    return "discovery.interpretation.learn";
  }

  if (intentId === "build" || directionId === "build") {
    return "discovery.interpretation.buildGeneric";
  }

  if (intentId === "infrastructure" || directionId === "run") {
    return "discovery.interpretation.infrastructure";
  }

  if (directionId || intentId) {
    return "discovery.interpretation.generic";
  }

  return null;
}
