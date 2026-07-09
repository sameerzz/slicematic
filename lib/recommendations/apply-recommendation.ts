import { OrderDraft } from "@/lib/types";
import { RecommendationResult } from "@/lib/recommendations/types";

export function applyRecommendationToDraft(
  draft: OrderDraft,
  recommendation: Pick<RecommendationResult, "baseId" | "pizzaId" | "toppingId">
): OrderDraft {
  return {
    ...draft,
    baseId: recommendation.baseId,
    pizzaId: recommendation.pizzaId,
    toppingIds: [recommendation.toppingId]
  };
}
