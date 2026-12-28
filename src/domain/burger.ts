export const INGREDIENT = {
  ONION_RING: "onion-ring",
  CHEESE_BUN: "cheese-bun",
  BRIOCHE_BUN: "brioche-bun",
  CHEESE_BUN_BASE: "cheese-bun-base",
  BRIOCHE_BUN_BASE: "brioche-bun-base",
  PEPPER_JAM: "pepper-jam",
  BERRY_REDUCTION: "berry-reduction",
  BBQ_CHICKEN: "bbq-chicken",
  PULLED_PORK: "pulled-pork",
  PHILADELPHIA: "philadelphia",
  BACON: "bacon",
  MOZZARELLA: "mozzarella",
  CHEDDAR: "cheddar",
  PATTY: "patty",
  LETTUCE: "lettuce",
  TOMATO: "tomato",
  CARAMELIZED_ONION: "caramelized-onion",
  CREAM_CHEESE: "cream-cheese",
  MUSHROOM_SAUCE: "mushroom-sauce",
  GARLIC_SAUCE: "garlic-sauce",
  HOUSE_SAUCE: "house-sauce",
} as const;

export type IngredientId = (typeof INGREDIENT)[keyof typeof INGREDIENT];

export const TONE = {
  MUSTARD: "mustard",
  TOMATO: "tomato",
  BERRY: "berry",
  PANELA: "panela",
  FIRE: "fire",
} as const;

export type Tone = (typeof TONE)[keyof typeof TONE];

export interface Burger {
  id: string;
  name: string;
  description: string;
  tone: Tone;
  /** De arriba hacia abajo, como se lee en la carta. */
  layers: readonly IngredientId[];
  /** Nombres propios de esta hamburguesa, cuando el genérico no aplica. */
  labels?: Partial<Record<IngredientId, string>>;
  /** Pesos colombianos. Sin precio confirmado, el sitio no muestra ninguno. */
  price?: number;
}
