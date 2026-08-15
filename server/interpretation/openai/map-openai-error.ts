import OpenAI from "openai";
import {
  ProviderApiError,
  ProviderTimeoutError,
  ProviderUnavailableError,
} from "../providers/interpretation-provider.js";
import type { ProviderFailureReason } from "../provider-diagnostics.js";

export function mapOpenAIClientError(error: unknown): Error {
  if (error instanceof OpenAI.APIConnectionTimeoutError) {
    return new ProviderTimeoutError();
  }
  if (
    error instanceof ProviderUnavailableError ||
    error instanceof ProviderTimeoutError
  ) {
    return error;
  }
  if (error instanceof ProviderApiError) {
    return error;
  }
  if (error instanceof OpenAI.APIError) {
    if (error.status === 401 || error.status === 403) {
      return new ProviderUnavailableError("OpenAI API key is invalid or unauthorized");
    }
    if (error.status === 429) {
      return new ProviderApiError("OpenAI quota exceeded or rate limited");
    }
    if (error.status === 404 && /model/i.test(error.message)) {
      return new ProviderApiError("OpenAI model is not available for this account");
    }
    return new ProviderApiError(error.message);
  }
  if (error instanceof Error) {
    return error;
  }
  return new ProviderApiError("OpenAI request failed");
}

export function getProviderFailureReason(error: unknown): ProviderFailureReason {
  if (error instanceof ProviderTimeoutError) {
    return "timeout";
  }
  if (error instanceof ProviderUnavailableError) {
    const message = error.message.toLowerCase();
    if (message.includes("not configured")) {
      return "provider_not_configured";
    }
    if (message.includes("missing") || message.includes("api key")) {
      return "missing_api_key";
    }
    return "authentication_failed";
  }
  if (error instanceof ProviderApiError) {
    const message = error.message.toLowerCase();
    if (message.includes("quota") || message.includes("rate limit")) {
      return "insufficient_quota";
    }
    if (message.includes("model")) {
      return "unsupported_model";
    }
    if (message.includes("invalid json") || message.includes("empty content")) {
      return "structured_output_validation_failed";
    }
    return "openai_request_failed";
  }
  if (error instanceof OpenAI.APIConnectionTimeoutError) {
    return "timeout";
  }
  if (error instanceof OpenAI.APIError) {
    if (error.status === 401 || error.status === 403) return "authentication_failed";
    if (error.status === 429) return "insufficient_quota";
    if (error.status === 404) return "unsupported_model";
    return "openai_request_failed";
  }
  return "internal_error";
}
