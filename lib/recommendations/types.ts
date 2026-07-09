import { MenuItem } from "@/lib/types";

export type RecommendationResult = {
  id: string;
  title: string;
  description: string;
  tag?: string;
  baseId: string;
  pizzaId: string;
  toppingId: string;
};

export type ResolvedRecommendation = RecommendationResult & {
  base: MenuItem;
  pizza: MenuItem;
  topping: MenuItem;
  unitPrice: number;
};
