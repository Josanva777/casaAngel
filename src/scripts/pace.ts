import { nextPace, PACE, startingPace, type Pace } from "../domain/pace.ts";

interface MemoryHint {
  deviceMemory?: number;
}

/** Cada cuánto se revisa si el equipo aguanta, y con cuántos cuadros como mínimo. */
const REVIEW_MS = 1500;
const REVIEW_FRAMES = 8;

const listeners = new Set<() => void>();
let pace: Pace = startingPace({
  cores: navigator.hardwareConcurrency,
  memory: (navigator as Navigator & MemoryHint).deviceMemory,
});
let frames: number[] = [];
let elapsed = 0;

export const currentPace = (): Pace => pace;

export const onPaceChange = (listener: () => void): void => {
  listeners.add(listener);
};

/** Recibe lo que tardó cada cuadro. Si el equipo no da abasto, la página se aliviana sola. */
export function reportFrame(ms: number): void {
  frames.push(ms);
  elapsed += ms;
  if (elapsed < REVIEW_MS || frames.length < REVIEW_FRAMES) return;

  const next = nextPace(pace, frames);
  frames = [];
  elapsed = 0;
  if (next === pace) return;
  pace = next;
  document.documentElement.toggleAttribute("data-calm", pace === PACE.CALM);
  for (const listener of listeners) listener();
}
