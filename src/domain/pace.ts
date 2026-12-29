/** Cuánto anima la página: todo, con el fuego a media resolución, o con el fuego quieto y sin vidrios. */
export const PACE = { FULL: "full", LIGHT: "light", CALM: "calm" } as const;

export type Pace = (typeof PACE)[keyof typeof PACE];

/** Lo que el navegador cuenta del equipo. Safari y Firefox no informan la memoria. */
export interface Device {
  cores?: number | undefined;
  /** En GB. */
  memory?: number | undefined;
}

const SLOWER: Readonly<Record<Pace, Pace>> = {
  [PACE.FULL]: PACE.LIGHT,
  [PACE.LIGHT]: PACE.CALM,
  [PACE.CALM]: PACE.CALM,
};

/** Menos de 25 cuadros por segundo. El ahorro de batería baja a 30 a propósito: eso no es un equipo lento. */
const SLOW_MS = 40;

export function startingPace({ cores = Infinity, memory = Infinity }: Device): Pace {
  return cores <= 2 || memory <= 2 ? PACE.LIGHT : PACE.FULL;
}

/** Baja un escalón si el cuadro típico tarda demasiado. La mediana ignora los tirones sueltos. */
export function nextPace(pace: Pace, frames: readonly number[]): Pace {
  const typical = [...frames].sort((a, b) => a - b)[Math.floor(frames.length / 2)] ?? 0;
  return typical > SLOW_MS ? SLOWER[pace] : pace;
}
