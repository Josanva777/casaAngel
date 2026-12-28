export const DELIVERY = {
  DELIVERY: "delivery",
  PICKUP: "pickup",
} as const;

export type Delivery = (typeof DELIVERY)[keyof typeof DELIVERY];

export const MAX_PER_ITEM = 20;

export interface OrderProduct {
  id: string;
  name: string;
  price?: number;
}

export interface Order {
  quantities: Readonly<Record<string, number>>;
  delivery: Delivery;
  name: string;
  address: string;
  notes: string;
}

export const EMPTY_ORDER: Order = {
  quantities: {},
  delivery: DELIVERY.DELIVERY,
  name: "",
  address: "",
  notes: "",
};

const clamp = (value: number) => Math.min(Math.max(Math.trunc(value), 0), MAX_PER_ITEM);

export function changeQuantity(order: Order, productId: string, delta: number): Order {
  const quantity = clamp((order.quantities[productId] ?? 0) + delta);
  const { [productId]: _previous, ...rest } = order.quantities;
  return { ...order, quantities: quantity > 0 ? { ...rest, [productId]: quantity } : rest };
}

export function countItems(order: Order): number {
  return Object.values(order.quantities).reduce((sum, quantity) => sum + quantity, 0);
}

/** `null` cuando falta algún precio: mejor no mostrar un total que mostrar uno falso. */
export function totalOf(order: Order, products: readonly OrderProduct[]): number | null {
  let total = 0;
  for (const product of products) {
    const quantity = order.quantities[product.id] ?? 0;
    if (quantity === 0) continue;
    if (product.price === undefined) return null;
    total += product.price * quantity;
  }
  return total;
}

export function formatPrice(pesos: number): string {
  return `$${pesos.toString().replace(/\B(?=(\d{3})+$)/g, ".")}`;
}

export function orderMessage(order: Order, products: readonly OrderProduct[]): string {
  const items = products
    .filter(({ id }) => (order.quantities[id] ?? 0) > 0)
    .map(({ id, name }) => `${order.quantities[id]} x ${name}`);
  if (items.length === 0) return "";

  const total = totalOf(order, products);
  const name = order.name.trim();
  const address = order.address.trim();
  const notes = order.notes.trim();
  const isDelivery = order.delivery === DELIVERY.DELIVERY;

  return [
    name ? `¡Hola! Soy ${name} y quiero pedir:` : "¡Hola! Quiero pedir:",
    "",
    ...items,
    "",
    isDelivery ? `A domicilio${address ? `: ${address}` : ""}` : "Paso a recogerlo",
    ...(notes ? [`Nota: ${notes}`] : []),
    total === null ? "¿Me confirman el total?" : `Total: ${formatPrice(total)}`,
  ].join("\n");
}

export function whatsappUrl(phone: string, message: string): string {
  return `https://wa.me/${phone}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}

/** Recupera un pedido guardado sin confiar en lo que haya en el navegador. */
export function parseOrder(raw: string | null, products: readonly OrderProduct[]): Order {
  if (raw === null) return EMPTY_ORDER;

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return EMPTY_ORDER;
  }
  if (!isRecord(data)) return EMPTY_ORDER;

  const saved = isRecord(data["quantities"]) ? data["quantities"] : {};
  const quantities: Record<string, number> = {};
  for (const { id } of products) {
    const quantity = saved[id];
    if (typeof quantity === "number" && Number.isFinite(quantity) && clamp(quantity) > 0) {
      quantities[id] = clamp(quantity);
    }
  }

  return {
    quantities,
    delivery: data["delivery"] === DELIVERY.PICKUP ? DELIVERY.PICKUP : DELIVERY.DELIVERY,
    name: asText(data["name"]),
    address: asText(data["address"]),
    notes: asText(data["notes"]),
  };
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const asText = (value: unknown): string => (typeof value === "string" ? value : "");
