import { z } from "zod";

/**
 * An exploration is the hands-on version of a pathway. Each stop asks one question:
 * the reader bets on an answer, tries a small scene, then keeps one sentence.
 */

/** Scenes that exist in the app, with the texts each one needs from the locale file. */
export const SCENE_TEXT_KEYS = {
  wallet: ["wallet", "pool", "received", "weight", "delegate", "spend", "simplified"],
  epochs: ["day", "advance", "event0", "event1", "event2", "event3", "event4"],
  pools: [
    "fee",
    "feeHelp",
    "saturation",
    "saturationHelp",
    "blocks",
    "blocksHelp",
    "hidden",
    "fictional",
    "pool1",
    "pool1Fee",
    "pool1Saturation",
    "pool1Blocks",
    "pool2",
    "pool2Fee",
    "pool2Saturation",
    "pool2Blocks",
    "pool3",
    "pool3Fee",
    "pool3Saturation",
    "pool3Blocks",
  ],
  vote: [
    "withdraw",
    "delegateVote",
    "abstain",
    "waiting",
    "refused",
    "ready",
    "withdrawn",
  ],
  message: [
    "sender",
    "found",
    "part1",
    "part1Help",
    "part2",
    "part2Help",
    "part3",
    "part3Help",
    "part4",
    "part4Help",
  ],
} as const;

export type SceneId = keyof typeof SCENE_TEXT_KEYS;

const sceneIdSchema = z.enum(Object.keys(SCENE_TEXT_KEYS) as [SceneId, ...SceneId[]]);

export const catalogExplorationSchema = z.object({
  pathwayId: z.string(),
  minutes: z.number().int().positive(),
  stops: z
    .array(
      z.object({
        id: z.string(),
        scene: sceneIdSchema,
        optionIds: z.array(z.string()).min(2),
      }),
    )
    .min(1),
  /** Official page where the reader can do the real thing. */
  realStepResourceId: z.string(),
  nextPathwayId: z.string(),
});

export const localeExplorationSchema = z.object({
  pathwayId: z.string(),
  realStep: z.string(),
  stops: z.record(
    z.string(),
    z.object({
      question: z.string(),
      options: z.record(z.string(), z.object({ label: z.string(), reply: z.string() })),
      tryIt: z.string(),
      scene: z.record(z.string(), z.string()),
      note: z.string(),
    }),
  ),
});

export type CatalogExploration = z.infer<typeof catalogExplorationSchema>;
export type LocaleExploration = z.infer<typeof localeExplorationSchema>;

export interface ExplorationStop {
  id: string;
  scene: SceneId;
  question: string;
  options: { id: string; label: string; reply: string }[];
  tryIt: string;
  sceneText: Record<string, string>;
  note: string;
}

export interface Exploration {
  pathwayId: string;
  minutes: number;
  stops: ExplorationStop[];
  realStep: string;
  realStepResourceId: string;
  nextPathwayId: string;
}

/** Joins the catalog with one language. Throws when a text is missing. */
export function resolveExploration(
  catalog: CatalogExploration,
  copy: LocaleExploration,
): Exploration {
  const fail = (detail: string): never => {
    throw new Error(`Exploration "${catalog.pathwayId}": ${detail}`);
  };

  return {
    pathwayId: catalog.pathwayId,
    minutes: catalog.minutes,
    realStep: copy.realStep,
    realStepResourceId: catalog.realStepResourceId,
    nextPathwayId: catalog.nextPathwayId,
    stops: catalog.stops.map((stop) => {
      const text = copy.stops[stop.id] ?? fail(`missing texts for stop "${stop.id}"`);
      for (const key of SCENE_TEXT_KEYS[stop.scene]) {
        if (!text.scene[key]) fail(`missing scene text "${stop.id}.${key}"`);
      }
      return {
        id: stop.id,
        scene: stop.scene,
        question: text.question,
        options: stop.optionIds.map((id) => ({
          id,
          ...(text.options[id] ?? fail(`missing option "${stop.id}.${id}"`)),
        })),
        tryIt: text.tryIt,
        sceneText: text.scene,
        note: text.note,
      };
    }),
  };
}
