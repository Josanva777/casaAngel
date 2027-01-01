/** Un horario que comparten varios días. Cierra siempre antes de la medianoche. */
export interface Shift {
  label: string;
  /** Como en `Date`: 0 es domingo. */
  days: readonly number[];
  opens: number;
  closes: number;
}

export interface OpeningStatus {
  isOpen: boolean;
  text: string;
}

const HOUR = 3_600_000;
/** Colombia no cambia la hora: siempre va cinco horas detrás de UTC. */
const COLOMBIA = -5 * HOUR;
const DAY_NAMES = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

/** La hora del local, para leer con los métodos UTC: quien mira la página puede estar en otro país. */
export const inColombia = (now: Date): Date => new Date(now.getTime() + COLOMBIA);

/** Con espacios que no se cortan, para que la hora no quede partida en dos líneas. */
export const formatHour = (hour: number, minutes = 0): string =>
  `${hour % 12 || 12}${minutes > 0 ? `:${String(minutes).padStart(2, "0")}` : ""}\u00a0${hour < 12 ? "a" : "p"}.\u00a0m.`;

export const formatShift = ({ label, opens, closes }: Shift): string =>
  `${label}, de\u00a0${hourInRange(opens, closes)}\u00a0a\u00a0${formatHour(closes)}`;

/** "de 5 a 10 p. m." alcanza cuando las dos horas son de la misma mitad del día. */
const hourInRange = (opens: number, closes: number): string =>
  opens < 12 === closes < 12 ? String(opens % 12 || 12) : formatHour(opens);

export function openingStatus(now: Date, schedule: readonly Shift[]): OpeningStatus {
  const local = inColombia(now);
  const today = local.getUTCDay();
  const hour = local.getUTCHours() + local.getUTCMinutes() / 60;
  const shiftOn = (day: number) => schedule.find(({ days }) => days.includes(day % 7));

  const current = shiftOn(today);
  if (current && hour >= current.opens && hour < current.closes) {
    return { isOpen: true, text: `Abierto ahora, hasta las ${formatHour(current.closes)}` };
  }
  if (current && hour < current.opens) {
    return { isOpen: false, text: `Abrimos hoy a las ${formatHour(current.opens)}` };
  }
  for (let ahead = 1; ahead <= 7; ahead++) {
    const next = shiftOn(today + ahead);
    if (!next) continue;
    const day = ahead === 1 ? "mañana" : `el ${DAY_NAMES[(today + ahead) % 7]}`;
    const text = `${day} a las ${formatHour(next.opens)}`;
    return { isOpen: false, text: current ? `Abrimos ${text}` : `Hoy no hay servicio. Volvemos ${text}` };
  }
  return { isOpen: false, text: "Cerrado" };
}
