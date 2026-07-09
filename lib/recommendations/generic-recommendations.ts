import { RecommendationResult } from "@/lib/recommendations/types";

export const GENERIC_RECOMMENDATIONS: RecommendationResult[] = [
  {
    id: "spicy-paneer-favourite",
    title: "Spicy Paneer Favourite",
    baseId: "B3",
    pizzaId: "P8",
    toppingId: "T10",
    tag: "Spicy Pick",
    description: "Rich, cheesy and finished with a spicy peri-peri kick."
  },
  {
    id: "classic-comfort",
    title: "Classic Comfort",
    baseId: "B1",
    pizzaId: "P1",
    toppingId: "T2",
    tag: "Classic",
    description: "A simple crowd favourite with extra mozzarella goodness."
  },
  {
    id: "loaded-veggie",
    title: "Loaded Veggie",
    baseId: "B2",
    pizzaId: "P5",
    toppingId: "T1",
    tag: "Veggie Favourite",
    description: "A hearty vegetable-loaded combination with a savoury olive finish."
  }
];
