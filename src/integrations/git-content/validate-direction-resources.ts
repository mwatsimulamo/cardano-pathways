import type {
  CatalogResource,
  DirectionResourceRoute,
} from "../../../content/schemas/content";

function routeSignature(route: DirectionResourceRoute): string {
  return `${route.directionId}|${route.roleId ?? ""}|${route.devExperience ?? ""}`;
}

export function validateDirectionResourceReferences(
  routes: DirectionResourceRoute[],
  catalogResources: CatalogResource[],
  knownDirectionIds: Set<string>,
): void {
  const knownResourceIds = new Set(catalogResources.map((resource) => resource.id));
  const seenSignatures = new Set<string>();
  const generalRouteCounts = new Map<string, number>();

  for (const route of routes) {
    const signature = routeSignature(route);
    if (seenSignatures.has(signature)) {
      throw new Error(
        `Duplicate direction route "${signature}" in direction-resources.yaml`,
      );
    }
    seenSignatures.add(signature);

    if (!knownDirectionIds.has(route.directionId)) {
      throw new Error(
        `Unknown directionId "${route.directionId}" in direction-resources.yaml`,
      );
    }

    const isGeneral = route.roleId == null && route.devExperience == null;
    if (isGeneral) {
      generalRouteCounts.set(
        route.directionId,
        (generalRouteCounts.get(route.directionId) ?? 0) + 1,
      );
    }

    const contextLabel = [
      route.roleId ? `role ${route.roleId}` : null,
      route.devExperience ? `devExperience ${route.devExperience}` : null,
    ]
      .filter(Boolean)
      .join(", ");

    const seen = new Set<string>();
    for (const resourceId of route.resourceIds) {
      if (!knownResourceIds.has(resourceId)) {
        throw new Error(
          `Unknown resource ID "${resourceId}" on direction "${route.directionId}"${contextLabel ? ` (${contextLabel})` : ""}`,
        );
      }
      if (seen.has(resourceId)) {
        throw new Error(
          `Duplicate resource ID "${resourceId}" on direction route "${route.directionId}"${contextLabel ? ` (${contextLabel})` : ""}`,
        );
      }
      seen.add(resourceId);
    }
  }

  for (const [directionId, count] of generalRouteCounts) {
    if (count > 1) {
      throw new Error(
        `Multiple general routes for direction "${directionId}" in direction-resources.yaml`,
      );
    }
  }
}

export function resolveDirectionResourceIdsFromRoutes(
  routes: DirectionResourceRoute[],
  directionId: string,
  roleId?: string,
  devExperience?: DirectionResourceRoute["devExperience"],
): string[] {
  const pick = (
    role?: string,
    dev?: DirectionResourceRoute["devExperience"],
  ): DirectionResourceRoute | undefined =>
    routes.find(
      (route) =>
        route.directionId === directionId &&
        (route.roleId ?? undefined) === (role ?? undefined) &&
        (route.devExperience ?? undefined) === (dev ?? undefined) &&
        route.resourceIds.length > 0,
    );

  if (roleId) {
    const matched = pick(roleId, devExperience) ?? pick(roleId, undefined);
    return matched?.resourceIds ?? [];
  }

  const matched = pick(undefined, devExperience) ?? pick(undefined, undefined);
  return matched?.resourceIds ?? [];
}
