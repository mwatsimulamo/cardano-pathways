#!/usr/bin/env tsx
/**
 * Optional, network-dependent external link check.
 * Does NOT fail CI by default — use manually or in a scheduled workflow.
 */
import { loadCatalogFromDisk } from "./lib/load-catalog.js";

const TIMEOUT_MS = 15_000;
const CONCURRENCY = 4;

async function checkUrl(
  url: string,
): Promise<{ ok: boolean; status?: number; error?: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      method: "HEAD",
      redirect: "follow",
      signal: controller.signal,
    });
    if (response.status === 405 || response.status === 501) {
      const getResponse = await fetch(url, {
        method: "GET",
        redirect: "follow",
        signal: controller.signal,
      });
      return { ok: getResponse.ok, status: getResponse.status };
    }
    return { ok: response.ok, status: response.status };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  } finally {
    clearTimeout(timer);
  }
}

async function main(): Promise<void> {
  const catalog = loadCatalogFromDisk();
  const active = catalog.resources.filter(
    (resource) => resource.reviewStatus !== "archived",
  );
  console.log(
    `Checking ${active.length} active resource URLs (network-dependent)...\n`,
  );

  const failures: Array<{ id: string; url: string; detail: string }> = [];

  for (let index = 0; index < active.length; index += CONCURRENCY) {
    const batch = active.slice(index, index + CONCURRENCY);
    const results = await Promise.all(
      batch.map(async (resource) => {
        const result = await checkUrl(resource.url);
        return { resource, result };
      }),
    );

    for (const { resource, result } of results) {
      if (result.ok) {
        console.log(`OK  ${resource.id}`);
      } else {
        const detail = result.error ?? `HTTP ${result.status ?? "unknown"}`;
        console.log(`FAIL ${resource.id} — ${detail}`);
        failures.push({ id: resource.id, url: resource.url, detail });
      }
    }
  }

  console.log("");
  if (failures.length === 0) {
    console.log("All checked URLs responded successfully.");
    return;
  }

  console.log(`${failures.length} URL(s) may need maintainer review:`);
  for (const failure of failures) {
    console.log(`  - ${failure.id}: ${failure.url} (${failure.detail})`);
  }
  console.log(
    "\nThis check is informational. Temporary outages do not invalidate catalog structure.",
  );
  process.exitCode = 1;
}

main();
