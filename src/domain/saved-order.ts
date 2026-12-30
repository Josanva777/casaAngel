import { asDelivery, clampQuantity, EMPTY_ORDER, type Order, type OrderProduct } from "./order.ts";

const HOUR = 3_600_000;

/** Dentro de este rato el pedido sigue puesto: quien sale a preguntar qué quieren los demás no pierde nada. */
export const PAUSE_AFTER = HOUR;
/** De la tarde a la noche se puede recuperar; al día siguiente se empieza de cero. */
export const FORGET_AFTER = 12 * HOUR;

export const STATE = {
  /** Se está armando: se muestra tal cual. */
  CURRENT: "current",
  /** Quedó a medias hace rato: se aparta y se ofrece recuperarlo. */
  PAUSED: "paused",
  /** Ya pasó a WhatsApp: se aparta, por si faltó algo. */
  SENT: "sent",
  /** Es viejo: los productos se borran. */
  EXPIRED: "expired",
} as const;

export type State = (typeof STATE)[keyof typeof STATE];

export interface SavedOrder {
  order: Order;
  /** Milisegundos de la última vez que el cliente lo tocó. */
  changedAt: number;
  sent: boolean;
}

export function stateOf({ changedAt, sent }: SavedOrder, now: number): State {
  const age = now - changedAt;
  /* Al revés para que una fecha ilegible, o del futuro, también cuente como vencida. */
  if (!(age >= 0 && age < FORGET_AFTER)) return STATE.EXPIRED;
  if (sent) return STATE.SENT;
  return age < PAUSE_AFTER ? STATE.CURRENT : STATE.PAUSED;
}

/** Deja el nombre, la dirección y el pago, para que quien vuelve no los escriba otra vez. */
export const withoutItems = (order: Order): Order => ({ ...order, quantities: {}, itemNotes: {}, notes: "" });

/** Devuelve lo pedido a un pedido vacío, sin tocar los datos de entrega que tenga. */
export const withItemsOf = (order: Order, { quantities, itemNotes, notes }: Order): Order => ({
  ...order,
  quantities,
  itemNotes,
  notes,
});

export const serialize = ({ order, changedAt, sent }: SavedOrder): string => JSON.stringify({ ...order, changedAt, sent });

/** Recupera un pedido guardado sin confiar en lo que haya en el navegador. */
export function parseSaved(raw: string | null, products: readonly OrderProduct[]): SavedOrder {
  const data = parseRecord(raw);
  return {
    order: {
      quantities: pick(data["quantities"], products, asQuantity),
      itemNotes: pick(data["itemNotes"], products, asText),
      delivery: asDelivery(data["delivery"]),
      name: asText(data["name"]) ?? EMPTY_ORDER.name,
      address: asText(data["address"]) ?? EMPTY_ORDER.address,
      payment: asText(data["payment"]) ?? EMPTY_ORDER.payment,
      notes: asText(data["notes"]) ?? EMPTY_ORDER.notes,
    },
    changedAt: Number(data["changedAt"]),
    sent: data["sent"] === true,
  };
}

function parseRecord(raw: string | null): Record<string, unknown> {
  try {
    return asRecord(JSON.parse(raw ?? "{}"));
  } catch {
    return {};
  }
}

/** Solo lo de productos que siguen en la carta, y solo si el dato sirve. */
function pick<T>(
  saved: unknown,
  products: readonly OrderProduct[],
  read: (value: unknown) => T | undefined,
): Record<string, T> {
  const record = asRecord(saved);
  return Object.fromEntries(
    products.flatMap(({ id }) => {
      const value = read(record[id]);
      return value === undefined ? [] : [[id, value]];
    }),
  );
}

const asRecord = (value: unknown): Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : {};

const asText = (value: unknown): string | undefined => (typeof value === "string" ? value : undefined);

const asQuantity = (value: unknown): number | undefined => {
  const quantity = typeof value === "number" && Number.isFinite(value) ? clampQuantity(value) : 0;
  return quantity > 0 ? quantity : undefined;
};
