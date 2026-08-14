import type { UserContext } from "../../../content/schemas/content";

const STORAGE_KEY = "cardano-pathways:user-context";

export function saveUserContext(context: UserContext): void {
  if (typeof sessionStorage === "undefined") return;
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(context));
}

export function loadUserContext(): UserContext | undefined {
  if (typeof sessionStorage === "undefined") return undefined;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return undefined;
    return JSON.parse(raw) as UserContext;
  } catch {
    return undefined;
  }
}

export function mergeUserContext(partial: UserContext): UserContext {
  return { ...loadUserContext(), ...partial };
}

/** Guided Finder replaces recommendation fields; only session progress carries over. */
export function mergeGuidedUserContext(guided: UserContext): UserContext {
  const session = loadUserContext();
  return {
    completedFoundation: session?.completedFoundation,
    familiarity: guided.familiarity,
    achievementIntentId: guided.achievementIntentId,
    devExperience: guided.devExperience,
    directionId: guided.directionId,
    roleId: guided.roleId,
  };
}
