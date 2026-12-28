const keyFor = (pathwayId: string) => `cardano-pathways:exploration:${pathwayId}`;

/** Ids of the stops already done. Kept in this browser only. */
export function loadDoneStops(pathwayId: string): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(keyFor(pathwayId)) ?? "[]");
    return Array.isArray(saved) ? saved.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function saveDoneStops(pathwayId: string, stopIds: string[]): void {
  try {
    localStorage.setItem(keyFor(pathwayId), JSON.stringify(stopIds));
  } catch {
    // Storage can be blocked. The exploration still works, without resuming later.
  }
}
