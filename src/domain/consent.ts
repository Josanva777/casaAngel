import { parseRecord } from "./record.ts";

/** Lo que el visitante decide sobre las cookies de medición. Mientras no decida, no hay ninguna. */
export const CHOICE = {
  ACCEPTED: "accepted",
  REJECTED: "rejected",
} as const;

export type Choice = (typeof CHOICE)[keyof typeof CHOICE];

export interface Decision {
  choice: Choice;
  /** Milisegundos del momento en que decidió. */
  decidedAt: number;
  /** La versión de la política que tenía a la vista: el permiso no vale para otra. */
  policy: string;
}

/** Pasado un año se vuelve a preguntar, haya dicho que sí o que no. */
export const ASK_AGAIN_AFTER = 365 * 24 * 3_600_000;

export const serializeDecision = (decision: Decision): string => JSON.stringify(decision);

/** La decisión que sigue valiendo, o undefined si hay que preguntar. */
export function parseDecision(raw: string | null, policy: string, now: number): Choice | undefined {
  const saved = parseRecord(raw);
  const age = now - Number(saved["decidedAt"]);
  if (saved["policy"] !== policy || !(age >= 0 && age < ASK_AGAIN_AFTER)) return undefined;
  return Object.values(CHOICE).find((choice) => choice === saved["choice"]);
}

/** Los dominios donde pudo quedar una cookie: el del sitio y los que lo contienen. */
export const cookieDomains = (hostname: string): string[] =>
  hostname.split(".").map((_, index, parts) => parts.slice(index).join("."));
