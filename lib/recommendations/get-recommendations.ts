import { MenuCatalog, MenuItem } from "@/lib/types";
import { roundMoney } from "@/lib/utils";
import { GENERIC_RECOMMENDATIONS } from "@/lib/recommendations/generic-recommendations";
import { ResolvedRecommendation } from "@/lib/recommendations/types";

function findActive(items: MenuItem[], id: string) {
  return items.find((item) => item.id === id && item.is_active !== false);
}

export function getRecommendations(catalog: MenuCatalog): ResolvedRecommendation[] {
  return GENERIC_RECOMMENDATIONS.flatMap((recommendation) => {
    const base = findActive(catalog.bases, recommendation.baseId);
    const pizza = findActive(catalog.pizzas, recommendation.pizzaId);
    const topping = findActive(catalog.toppings, recommendation.toppingId);

    if (!base || !pizza || !topping) {
      return [];
    }

    return {
      ...recommendation,
      base,
      pizza,
      topping,
      unitPrice: roundMoney(base.price_inr + pizza.price_inr + topping.price_inr)
    };
  });
}
