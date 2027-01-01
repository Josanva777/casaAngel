import { formatHour, inColombia } from "./hours.ts";

/** El número que identifica un reclamo: "CA-20261229-183045" es la fecha y la hora de Colombia. */
export function claimNumber(now: Date): string {
  const digits = inColombia(now).toISOString().replace(/\D/g, "");
  return `CA-${digits.slice(0, 8)}-${digits.slice(8, 14)}`;
}

/** La ley pide que el reclamo quede con número, fecha y hora. Así el cliente los conserva en su chat. */
export function claimMessage(now: Date): string {
  const local = inColombia(now);
  const [year, month, day] = local.toISOString().slice(0, 10).split("-");
  const time = formatHour(local.getUTCHours(), local.getUTCMinutes()).replaceAll("\u00a0", " ");
  return [
    "Hola, quiero presentar una petición, queja o reclamo.",
    "",
    `*Radicado:* ${claimNumber(now)}`,
    `*Fecha:* ${day}/${month}/${year}, ${time}`,
    "*Mi nombre:* ",
    "*Qué pasó y qué solicito:* ",
  ].join("\n");
}
