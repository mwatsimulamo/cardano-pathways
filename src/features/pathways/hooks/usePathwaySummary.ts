import { useCallback, useState } from "react";
import type { PathwaySummaryResult } from "../../../../content/schemas/pathway-summary";
import { requestPathwaySummary } from "@/integrations/ai-providers/http-pathway-summarizer";

export function usePathwaySummary(pathwayId: string, locale: string) {
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<PathwaySummaryResult | null>(null);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    if (loading) return;
    setLoading(true);
    setError(false);
    try {
      const result = await requestPathwaySummary(pathwayId, locale);
      setSummary(result);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [loading, locale, pathwayId]);

  return { loading, summary, error, load };
}
