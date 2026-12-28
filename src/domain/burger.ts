export const INGREDIENT = {
  ONION_RING: "onion-ring",
  CHEESE_BUN: "cheese-bun",
  PRETZEL_BUN: "pretzel-bun",
  CHEESE_BUN_BASE: "cheese-bun-base",
  PRETZEL_BUN_BASE: "pretzel-bun-base",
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
  ONION: "onion",
  CREAM_CHEESE: "cream-cheese",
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

export const VARIANT = {
  SINGLE: "sencilla",
  DOUBLE: "doble",
  COMBO: "combo",
} as const;

export type Variant = (typeof VARIANT)[keyof typeof VARIANT];

export interface Burger {
  id: string;
  name: string;
  description: string;
  tone: Tone;
  /** De arriba hacia abajo, en el orden en que se ven al desarmarla. */
  layers: readonly IngredientId[];
  /** Pesos colombianos. Solo aparecen las versiones que ofrece la carta. */
  prices: Partial<Record<Variant, number>>;
}
