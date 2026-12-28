import {
  INGREDIENT as I,
  TONE,
  VARIANT,
  type Burger,
  type IngredientId,
  type Variant,
} from "../domain/burger.ts";
import type { OrderProduct } from "../domain/order.ts";

/** Carta vigente de Casa Ángel Burger, diciembre de 2026. */
export const MENU: readonly Burger[] = [
  {
    id: "clasica",
    name: "Clásica",
    description: "La receta que nos dio inicio, con mermelada de pimentón y queso crema.",
    tone: TONE.MUSTARD,
    prices: { [VARIANT.SINGLE]: 29000, [VARIANT.DOUBLE]: 33000, [VARIANT.COMBO]: 35000 },
    layers: [
      I.CHEESE_BUN,
      I.PEPPER_JAM,
      I.BACON,
      I.MOZZARELLA,
      I.PATTY,
      I.LETTUCE,
      I.TOMATO,
      I.ONION,
      I.CREAM_CHEESE,
      I.CHEESE_BUN_BASE,
    ],
  },
  {
    id: "mixta",
    name: "Mixta",
    description: "Carne y pollo BBQ en una sola experiencia.",
    tone: TONE.TOMATO,
    prices: { [VARIANT.SINGLE]: 33000, [VARIANT.COMBO]: 39000 },
    layers: [
      I.CHEESE_BUN,
      I.BBQ_CHICKEN,
      I.BACON,
      I.MOZZARELLA,
      I.PATTY,
      I.ONION,
      I.TOMATO,
      I.LETTUCE,
      I.CHEESE_BUN_BASE,
    ],
  },
  {
    id: "philadelphia",
    name: "Philadelphia",
    description: "La favorita de la casa: queso Philadelphia bañado en reducción de frutos rojos.",
    tone: TONE.BERRY,
    prices: { [VARIANT.SINGLE]: 32000, [VARIANT.DOUBLE]: 36000, [VARIANT.COMBO]: 38000 },
    layers: [
      I.CHEESE_BUN,
      I.BERRY_REDUCTION,
      I.PHILADELPHIA,
      I.BACON,
      I.MOZZARELLA,
      I.PATTY,
      I.ONION,
      I.TOMATO,
      I.LETTUCE,
      I.CHEESE_BUN_BASE,
    ],
  },
  {
    id: "pulled-pork",
    name: "Pulled Pork",
    description: "La más intensa de la casa: carne y cerdo desmechado en salsa de panela.",
    tone: TONE.PANELA,
    prices: { [VARIANT.SINGLE]: 31000, [VARIANT.COMBO]: 37000 },
    layers: [
      I.PRETZEL_BUN,
      I.PULLED_PORK,
      I.BACON,
      I.MOZZARELLA,
      I.PATTY,
      I.TOMATO,
      I.ONION,
      I.LETTUCE,
      I.PRETZEL_BUN_BASE,
    ],
  },
];

interface VariantLabel {
  variant: Variant;
  label: string;
  productName: (burger: string) => string;
}

const VARIANT_LABELS: readonly VariantLabel[] = [
  { variant: VARIANT.SINGLE, label: "Sencilla", productName: (burger) => `${burger} sencilla` },
  { variant: VARIANT.DOUBLE, label: "Doble", productName: (burger) => `${burger} doble` },
  { variant: VARIANT.COMBO, label: "Combo", productName: (burger) => `Combo ${burger}` },
];

export interface BurgerProduct extends OrderProduct {
  label: string;
}

/** Lo que se puede pedir de una hamburguesa: una entrada por cada versión con precio. */
export function productsOf({ id, name, prices }: Burger): BurgerProduct[] {
  return VARIANT_LABELS.flatMap(({ variant, label, productName }) => {
    const price = prices[variant];
    return price === undefined ? [] : [{ id: `${id}-${variant}`, name: productName(name), label, price }];
  });
}

export const startingPrice = (burger: Burger): number =>
  Math.min(...productsOf(burger).map(({ price }) => price));

/** Dibujada a partir del póster de Qué Delicia Girardota 2026. No figura en la carta. */
export const ANGEL_LAYERS: readonly IngredientId[] = [
  I.ONION_RING,
  I.CHEESE_BUN,
  I.BACON,
  I.CHEDDAR,
  I.PATTY,
  I.TOMATO,
  I.LETTUCE,
  I.CHEESE_BUN_BASE,
];
