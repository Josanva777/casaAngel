import {
  INGREDIENT as I,
  VARIANT,
  type Burger,
  type Variant,
} from "../domain/burger.ts";
import { KIND, type OrderProduct } from "../domain/order.ts";

/** Carta vigente de Casa Ángel Burger, diciembre de 2026. */
export const MENU: readonly Burger[] = [
  {
    id: "clasica",
    name: "Clásica",
    description: "La receta que nos dio inicio, con mermelada de pimentón y queso crema.",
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
  includes?: string;
}

const VARIANT_LABELS: readonly VariantLabel[] = [
  { variant: VARIANT.SINGLE, label: "Sencilla", productName: (burger) => `${burger} sencilla` },
  { variant: VARIANT.DOUBLE, label: "Doble", productName: (burger) => `${burger} doble` },
  {
    variant: VARIANT.COMBO,
    label: "Combo",
    productName: (burger) => `Combo ${burger}`,
    includes: "con papas y bebida de 250 ml",
  },
];

export interface BurgerProduct extends OrderProduct {
  label: string;
}

/** Lo que se puede pedir de una hamburguesa: una entrada por cada versión con precio. */
export function productsOf({ id, name, prices }: Burger): BurgerProduct[] {
  return VARIANT_LABELS.flatMap(({ variant, label, productName, includes }) => {
    const price = prices[variant];
    if (price === undefined) return [];
    return [
      {
        id: `${id}-${variant}`,
        kind: KIND.BURGER,
        name: productName(name),
        label,
        price,
        ...(includes && { includes }),
      },
    ];
  });
}

export const startingPrice = (burger: Burger): number =>
  Math.min(...productsOf(burger).map(({ price }) => price));
