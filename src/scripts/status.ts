import { BUSINESS } from "../data/business.ts";
import { openingStatus } from "../domain/hours.ts";

const MINUTE = 60_000;

/** Dice si el local está abierto y lo revisa cada minuto: la página puede quedar abierta horas. */
export function followHours(notices: readonly HTMLElement[]): void {
  const refresh = () => {
    const { isOpen, text } = openingStatus(new Date(), BUSINESS.schedule);
    for (const notice of notices) {
      notice.toggleAttribute("data-open", isOpen);
      notice.querySelector("[data-status-text]")!.textContent = text;
    }
  };
  refresh();
  setInterval(refresh, MINUTE);
}
