import { KIND, type OrderProduct } from "../domain/order.ts";

/** Cómo se dibuja la botella. Las medidas son relativas: la más grande se ve más grande. */
export interface Bottle {
  height: number;
  width: number;
  liquid: string;
  label: string;
  cap: string;
}

export interface Drink {
  id: string;
  name: string;
  size?: string;
  price: number;
  bottle: Bottle;
}

const COLA = { liquid: "#4a1a0c", label: "#d3251c", cap: "#d3251c" };
const SODA = { liquid: "#7a2c10", label: "#dda75c", cap: "#dda75c" };

/** Bebidas que maneja el negocio, con precios de diciembre de 2026. */
export const DRINKS: readonly Drink[] = [
  { id: "gaseosa-250", name: "Gaseosa", size: "250 ml", price: 3000, bottle: { height: 46, width: 18, ...SODA } },
  { id: "gaseosa-400", name: "Gaseosa", size: "400 ml", price: 5000, bottle: { height: 58, width: 21, ...SODA } },
  { id: "coca-cola-1500", name: "Coca-Cola", size: "1,5 L", price: 9000, bottle: { height: 78, width: 30, ...COLA } },
  {
    id: "fuze-tea",
    name: "Fuze Tea",
    price: 5000,
    bottle: { height: 58, width: 21, liquid: "#c8701c", label: "#f0b429", cap: "#2f7d4f" },
  },
  {
    id: "agua-limon-600",
    name: "Agua de limón",
    size: "600 ml",
    price: 5000,
    bottle: { height: 64, width: 22, liquid: "#e3eaa0", label: "#8fb52c", cap: "#8fb52c" },
  },
  {
    id: "agua-manzana-600",
    name: "Agua de manzana",
    size: "600 ml",
    price: 5000,
    bottle: { height: 64, width: 22, liquid: "#e88fa0", label: "#d8456b", cap: "#fdf3e3" },
  },
  {
    id: "agua-natural",
    name: "Agua natural",
    price: 4000,
    bottle: { height: 60, width: 21, liquid: "#a9d6e8", label: "#2f7fb8", cap: "#2f7fb8" },
  },
];

export const drinkProduct = ({ id, name, size, price }: Drink): OrderProduct => ({
  id,
  kind: KIND.DRINK,
  name: size ? `${name} ${size}` : name,
  price,
});
