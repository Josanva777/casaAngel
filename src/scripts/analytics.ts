import { ASK_AGAIN_AFTER, cookieDomains } from "../domain/consent.ts";
import type { MeasuredEvent } from "../domain/measure.ts";

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

let isMeasuring = false;
let isPrepared = false;

function gtag(..._command: unknown[]): void {
  /* Google solo reconoce el objeto `arguments`: un arreglo lo ignora. */
  (window.dataLayer ??= []).push(arguments);
}

/** El interruptor que respeta la librería de Google antes de guardar una cookie o enviar algo. */
const setDisabled = (id: string, isDisabled: boolean): void => {
  Object.assign(window, { [`ga-disable-${id}`]: isDisabled });
};

/** Empieza a medir. Solo se llama con el permiso del visitante: antes no se descarga nada de Google. */
export function startMeasuring(id: string): void {
  isMeasuring = true;
  setDisabled(id, false);
  if (isPrepared) return;
  isPrepared = true;

  /* El permiso es para medir visitas, no para publicidad. */
  gtag("consent", "default", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
  });
  gtag("js", new Date());
  gtag("config", id, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_expires: ASK_AGAIN_AFTER / 1000,
  });

  /* Las pruebas en el equipo no cuentan como visitas. */
  if (import.meta.env.DEV) return;
  whenIdle(() => {
    if (!isMeasuring) return;
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
    document.head.append(script);
  });
}

/** Deja de medir y borra las cookies que haya puesto Google. */
export function stopMeasuring(id: string): void {
  isMeasuring = false;
  setDisabled(id, true);
  const names = document.cookie
    .split("; ")
    .map((cookie) => cookie.split("=")[0] ?? "")
    .filter((name) => /^_ga(_|$)/.test(name));
  for (const name of names) {
    for (const domain of cookieDomains(location.hostname)) {
      document.cookie = `${name}=; Max-Age=0; Path=/; Domain=${domain}`;
    }
  }
}

/** Sin permiso no hace nada, así el pedido no necesita preguntar. */
export function track({ name, ...details }: MeasuredEvent): void {
  if (isMeasuring) gtag("event", name, details);
}

/** La medición espera a que termine de cargar lo que el visitante vino a ver. */
function whenIdle(task: () => void): void {
  const schedule = () => {
    if ("requestIdleCallback" in window) requestIdleCallback(task, { timeout: 4000 });
    else setTimeout(task, 1500);
  };
  if (document.readyState === "complete") schedule();
  else addEventListener("load", schedule, { once: true });
}
