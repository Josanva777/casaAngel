import { isStepComplete, STEP, subtotalOf, totalOf, type Order, type OrderProduct, type Step } from "./order.ts";

/**
 * Son los nombres que recomienda Google: con ellos, Analytics arma solo el informe de en qué paso
 * se abandonan los pedidos. `purchase` es un pedido que pasó a WhatsApp, no una venta confirmada.
 */
export const EVENT = {
  ADDED: "add_to_cart",
  BURGERS_DONE: "begin_checkout",
  DELIVERY_DONE: "add_shipping_info",
  PAYMENT_DONE: "add_payment_info",
  SENT: "purchase",
} as const;

export type EventName = (typeof EVENT)[keyof typeof EVENT];

export interface MeasuredItem {
  item_id: string;
  item_name: string;
  item_category: string;
  price: number;
  quantity: number;
}

/** Nunca lleva el nombre, la dirección ni las notas: Google lo prohíbe y el cliente no lo autorizó. */
export interface MeasuredEvent {
  name: EventName;
  currency: "COP";
  value: number;
  items: MeasuredItem[];
  shipping?: number;
  shipping_tier?: string;
  transaction_id?: string;
}

/** La bebida es opcional: pasarla de largo no dice nada del pedido. */
const STEP_EVENTS: Readonly<Partial<Record<Step, EventName>>> = {
  [STEP.BURGERS]: EVENT.BURGERS_DONE,
  [STEP.DELIVERY]: EVENT.DELIVERY_DONE,
  [STEP.PAYMENT]: EVENT.PAYMENT_DONE,
};

const measuredItem = ({ id, name, kind, price }: OrderProduct, quantity: number): MeasuredItem => ({
  item_id: id,
  item_name: name,
  item_category: kind,
  price,
  quantity,
});

export const addedEvent = (product: OrderProduct): MeasuredEvent => ({
  name: EVENT.ADDED,
  currency: "COP",
  value: product.price,
  items: [measuredItem(product, 1)],
});

function orderEvent(name: EventName, order: Order, products: readonly OrderProduct[]): MeasuredEvent {
  return {
    name,
    currency: "COP",
    value: subtotalOf(order, products),
    items: products.flatMap((product) => {
      const quantity = order.quantities[product.id] ?? 0;
      return quantity > 0 ? [measuredItem(product, quantity)] : [];
    }),
  };
}

/** Lo que se mide al dejar atrás un paso, si quedó completo. */
export function stepEvent(step: Step, order: Order, products: readonly OrderProduct[]): MeasuredEvent | undefined {
  const name = STEP_EVENTS[step];
  if (!name || !isStepComplete(order, step, products)) return undefined;
  const event = orderEvent(name, order, products);
  return step === STEP.DELIVERY ? { ...event, shipping_tier: order.delivery } : event;
}

/** `sentAt` distingue un pedido de otro, para que Google no cuente dos veces el mismo. */
export const sentEvent = (
  order: Order,
  products: readonly OrderProduct[],
  urbanFee: number,
  sentAt: number,
): MeasuredEvent => ({
  ...orderEvent(EVENT.SENT, order, products),
  shipping: totalOf(order, products, urbanFee).amount - subtotalOf(order, products),
  shipping_tier: order.delivery,
  transaction_id: sentAt.toString(36),
});
