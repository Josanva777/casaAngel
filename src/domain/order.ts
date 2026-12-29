export const DELIVERY = {
  URBAN: "urban",
  RURAL: "rural",
  PICKUP: "pickup",
} as const;

export type Delivery = (typeof DELIVERY)[keyof typeof DELIVERY];

export const KIND = {
  BURGER: "burger",
  DRINK: "drink",
} as const;

export type Kind = (typeof KIND)[keyof typeof KIND];

export const MAX_PER_ITEM = 20;

export interface OrderProduct {
  id: string;
  kind: Kind;
  name: string;
  price: number;
  /** Lo que trae además de la hamburguesa, para que el cliente sepa qué pide. */
  includes?: string;
}

export interface OrderTotal {
  /** Dice si el domicilio está incluido, para que nadie se lleve una sorpresa al pagar. */
  label: string;
  amount: number;
}

export interface Order {
  quantities: Readonly<Record<string, number>>;
  delivery: Delivery;
  name: string;
  address: string;
  payment: string;
  notes: string;
}

export const EMPTY_ORDER: Order = {
  quantities: {},
  delivery: DELIVERY.URBAN,
  name: "",
  address: "",
  payment: "",
  notes: "",
};

/** Los pasos del pedido, en el orden en que se completan. */
export const STEP = {
  BURGERS: "burgers",
  DRINKS: "drinks",
  DELIVERY: "delivery",
  PAYMENT: "payment",
} as const;

export type Step = (typeof STEP)[keyof typeof STEP];

export const STEPS: readonly Step[] = [STEP.BURGERS, STEP.DRINKS, STEP.DELIVERY, STEP.PAYMENT];

const clamp = (value: number) => Math.min(Math.max(Math.trunc(value), 0), MAX_PER_ITEM);

export function changeQuantity(order: Order, productId: string, delta: number): Order {
  const quantity = clamp((order.quantities[productId] ?? 0) + delta);
  const { [productId]: _previous, ...rest } = order.quantities;
  return { ...order, quantities: quantity > 0 ? { ...rest, [productId]: quantity } : rest };
}

export function countItems(order: Order): number {
  return Object.values(order.quantities).reduce((sum, quantity) => sum + quantity, 0);
}

export const includesKind = (order: Order, products: readonly OrderProduct[], wanted: Kind): boolean =>
  products.some(({ id, kind }) => kind === wanted && (order.quantities[id] ?? 0) > 0);

export function isStepComplete(order: Order, step: Step, products: readonly OrderProduct[]): boolean {
  switch (step) {
    case STEP.BURGERS:
      return includesKind(order, products, KIND.BURGER);
    /* Las bebidas acompañan: nadie está obligado a pedir una. */
    case STEP.DRINKS:
      return true;
    case STEP.DELIVERY:
      return order.name.trim() !== "" && (order.delivery === DELIVERY.PICKUP || order.address.trim() !== "");
    case STEP.PAYMENT:
      return order.payment.trim() !== "";
  }
}

/** El primer paso que falta, o undefined si el pedido ya se puede enviar. */
export const pendingStep = (order: Order, products: readonly OrderProduct[]): Step | undefined =>
  STEPS.find((step) => !isStepComplete(order, step, products));

/** Lo que suman los productos, sin domicilio. */
export function subtotalOf(order: Order, products: readonly OrderProduct[]): number {
  return products.reduce((sum, { id, price }) => sum + price * (order.quantities[id] ?? 0), 0);
}

export function totalOf(order: Order, products: readonly OrderProduct[], urbanFee: number): OrderTotal {
  const amount = subtotalOf(order, products);
  if (amount === 0 || order.delivery === DELIVERY.PICKUP) return { label: "Total", amount };
  return order.delivery === DELIVERY.URBAN
    ? { label: "Total con domicilio", amount: amount + urbanFee }
    : { label: "Total sin domicilio", amount };
}

export function formatPrice(pesos: number): string {
  return `$${pesos.toString().replace(/\B(?=(\d{3})+$)/g, ".")}`;
}

/** Sigue el formato que pide el negocio, para que el pedido llegue completo en un solo mensaje. */
export function orderMessage(order: Order, products: readonly OrderProduct[], urbanFee: number): string {
  const items = products.flatMap(({ id, name, price, includes }) => {
    const quantity = order.quantities[id] ?? 0;
    return quantity > 0 ? [`${quantity} x ${name}${includes ? `, ${includes}` : ""}: ${formatPrice(price * quantity)}`] : [];
  });
  if (items.length === 0) return "";

  const total = totalOf(order, products, urbanFee);
  const isPickup = order.delivery === DELIVERY.PICKUP;
  const deliveryFee =
    order.delivery === DELIVERY.URBAN
      ? `Domicilio en zona urbana: ${formatPrice(urbanFee)}`
      : "Domicilio a vereda: lo define el domiciliario";
  const notes = order.notes.trim();

  return [
    "¡Hola! Quiero hacer un pedido.",
    "",
    "🍔 *Pedido:*",
    ...items,
    ...(isPickup ? [] : [deliveryFee]),
    `*${total.label}:* ${formatPrice(total.amount)}`,
    "",
    `👤 *Nombre:* ${order.name.trim()}`,
    `📍 *Dirección de entrega:* ${isPickup ? "Recojo en el local" : order.address.trim()}`,
    `💳 *Método de pago:* ${order.payment.trim()}`,
    ...(notes ? [`📝 *Indicaciones:* ${notes}`] : []),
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
    delivery: asDelivery(data["delivery"]),
    name: asText(data["name"]),
    address: asText(data["address"]),
    payment: asText(data["payment"]),
    notes: asText(data["notes"]),
  };
}

/** Lo que no se reconoce cuenta como zona urbana, la opción marcada de entrada. */
export const asDelivery = (value: unknown): Delivery =>
  Object.values(DELIVERY).find((option) => option === value) ?? DELIVERY.URBAN;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const asText = (value: unknown): string => (typeof value === "string" ? value : "");
