import { BUSINESS } from "../data/business.ts";
import { claimMessage } from "../domain/claim.ts";
import { whatsappUrl } from "../domain/order.ts";

/** El radicado se genera al tocar el botón, con la hora de ese momento. Sin JavaScript abre el chat vacío. */
export function numberClaims(link: HTMLAnchorElement): void {
  link.addEventListener("click", () => {
    link.href = whatsappUrl(BUSINESS.phone, claimMessage(new Date()));
  });
}
