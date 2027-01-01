import { CHOICE, parseDecision, serializeDecision, type Choice } from "../domain/consent.ts";
import { startMeasuring, stopMeasuring } from "./analytics.ts";
import { storage, STORED } from "./storage.ts";

const STATE_TEXTS: Readonly<Record<Choice, string>> = {
  [CHOICE.ACCEPTED]: "Aceptaste las cookies.",
  [CHOICE.REJECTED]: "Rechazaste las cookies.",
};

/** Pregunta por las cookies de medición y aplica la respuesta. Está en src/components/Consent.astro. */
export function setupConsent(notice: HTMLElement): void {
  const { analyticsId = "", policy = "" } = notice.dataset;
  const openers = document.querySelectorAll<HTMLElement>("[data-consent-open]");
  const states = document.querySelectorAll<HTMLElement>("[data-consent-state]");
  let opener: HTMLElement | undefined;

  const showState = (choice: Choice | undefined) => {
    for (const state of states) state.textContent = choice ? STATE_TEXTS[choice] : "Todavía no has decidido.";
  };

  const decide = (choice: Choice) => {
    storage.write(STORED.COOKIES, serializeDecision({ choice, decidedAt: Date.now(), policy }));
    if (choice === CHOICE.ACCEPTED) startMeasuring(analyticsId);
    else stopMeasuring(analyticsId);
    showState(choice);
    notice.hidden = true;
    opener?.focus();
    opener = undefined;
  };

  for (const button of notice.querySelectorAll<HTMLElement>("[data-choice]")) {
    button.addEventListener("click", () => decide(button.dataset["choice"] as Choice));
  }
  for (const button of openers) {
    button.hidden = false;
    button.addEventListener("click", () => {
      opener = button;
      notice.hidden = false;
      notice.focus();
    });
  }

  const choice = parseDecision(storage.read(STORED.COOKIES), policy, Date.now());
  if (choice === CHOICE.ACCEPTED) startMeasuring(analyticsId);
  notice.hidden = choice !== undefined;
  showState(choice);
}
