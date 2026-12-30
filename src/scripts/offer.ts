import { STATE } from "../domain/saved-order.ts";

/** Por qué el pedido dejó de estar puesto. */
export const REASON = {
  PAUSED: STATE.PAUSED,
  SENT: STATE.SENT,
  CLEARED: "cleared",
} as const;

export type Reason = (typeof REASON)[keyof typeof REASON];

interface OfferText {
  title: string;
  /** Si falta, se dice cuánto había en el pedido. */
  detail?: string;
  dismiss: string;
}

const TEXTS: Readonly<Record<Reason, OfferText>> = {
  [REASON.PAUSED]: { title: "Dejaste un pedido sin enviar", dismiss: "Empezar otro" },
  [REASON.SENT]: {
    title: "¿Enviaste tu pedido?",
    detail: "Si falta algo, recupéralo y envíalo de nuevo.",
    dismiss: "Sí, ya lo envié",
  },
  [REASON.CLEARED]: { title: "Vaciaste tu pedido", dismiss: "Dejarlo vacío" },
};

export interface Offer {
  show: (reason: Reason, contents: string) => void;
  hide: () => void;
}

/** El aviso que ofrece recuperar un pedido apartado. Está en src/components/SavedOrder.astro. */
export function setupOffer(notice: HTMLElement, recover: () => void, dismiss: () => void): Offer {
  const find = (part: string): HTMLElement => {
    const found = notice.querySelector<HTMLElement>(`[data-saved-${part}]`);
    if (!found) throw new Error(`Falta data-saved-${part} en el aviso del pedido`);
    return found;
  };
  const title = find("title");
  const detail = find("detail");
  const dismissButton = find("dismiss");

  find("recover").addEventListener("click", recover);
  dismissButton.addEventListener("click", dismiss);

  return {
    show(reason, contents) {
      const text = TEXTS[reason];
      /* Primero se muestra: el lector de pantalla anuncia lo que cambia dentro de algo visible. */
      notice.hidden = false;
      title.textContent = text.title;
      detail.textContent = text.detail ?? contents;
      dismissButton.textContent = text.dismiss;
    },
    hide() {
      notice.hidden = true;
    },
  };
}
