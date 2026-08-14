import OpenAI from "openai";
import { pathwaySummaryResultSchema } from "../../content/schemas/pathway-summary";
import type { OpenAIInterpretConfig } from "../interpretation/openai/config";
import { mapOpenAIClientError } from "../interpretation/openai/map-openai-error";
import type { PathwaySummaryProvider } from "./pathway-summary-provider";
import {
  buildPathwaySummarySystemInstruction,
  buildPathwaySummaryUserMessage,
} from "./pathway-summary-provider";
import type { PathwaySummarySource } from "./load-pathway-summary-source";
import { PATHWAY_SUMMARY_JSON_SCHEMA } from "./pathway-summary-json-schema";
import { INTERPRETATION_REQUEST_TIMEOUT_MS } from "../interpretation/types";

export class OpenAIPathwaySummaryProvider implements PathwaySummaryProvider {
  constructor(private readonly config: OpenAIInterpretConfig) {}

  async summarize(source: PathwaySummarySource) {
    const timeoutMs = Math.max(INTERPRETATION_REQUEST_TIMEOUT_MS - 1_000, 5_000);
    const openai = new OpenAI({
      apiKey: this.config.apiKey,
      timeout: timeoutMs,
      maxRetries: 0,
    });

    let response;
    try {
      response = await openai.chat.completions.create({
        model: this.config.model,
        messages: [
          {
            role: "system",
            content: buildPathwaySummarySystemInstruction(source.locale),
          },
          { role: "user", content: buildPathwaySummaryUserMessage(source) },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "pathway_summary",
            strict: true,
            schema: PATHWAY_SUMMARY_JSON_SCHEMA,
          },
        },
        temperature: 0,
        max_completion_tokens: 320,
      });
    } catch (error) {
      throw mapOpenAIClientError(error);
    }

    const content = response.choices[0]?.message?.content;
    if (!content) throw new Error("OpenAI returned empty summary content");

    const raw = JSON.parse(content) as Record<string, unknown>;
    if (raw.recommendedBefore === null) delete raw.recommendedBefore;

    const parsed = pathwaySummaryResultSchema.safeParse(raw);
    if (!parsed.success) {
      throw new Error("OpenAI summary failed validation");
    }
    return parsed.data;
  }
}
