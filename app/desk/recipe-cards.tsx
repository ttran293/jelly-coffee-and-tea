import dynamic from "next/dynamic";
import { CARD_RECIPES } from "../card/recipes";
import { recipes } from "../recipes";

const Card3D = dynamic(() => import("../card/studio").then((module) => module.Card3D), { ssr: false });
const cards = CARD_RECIPES.filter((card) => recipes.some((recipe) => recipe.id === card.id));
const stacks = new Map(
  cards.map((card, index) => [card.id, [...cards.slice(index), ...cards.slice(0, index)].slice(0, 3)]),
);

export function RecipeCards({ recipeId }: { recipeId: string }) {
  const stack = stacks.get(recipeId);
  return stack ? <Card3D theme="spring" recipes={stack} featuredIndex={0} /> : null;
}
