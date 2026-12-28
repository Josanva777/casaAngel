import { between, round, seeded } from "./geometry.ts";

export const FLAMES_WIDTH = 1440;

/** Franja de llamas que nace en `y = height` y sube. Se estira a lo ancho sin perder la base. */
export function flames(seed: number, tongues: number, height: number, low = 0.35): string {
  const random = seeded(seed);
  const step = FLAMES_WIDTH / tongues;
  let d = `M0 ${height}V${round(height * 0.8)}`;
  for (let i = 0; i < tongues; i++) {
    const x = i * step;
    const top = height * (1 - between(random, low, 1));
    const valley = height * between(random, 0.68, 0.86);
    const tip = x + step * between(random, 0.5, 0.78);
    d += `C${round(x + step * 0.02)} ${round(height * 0.5)} ${round(tip + step * 0.06)} ${round(top + (height - top) * 0.42)} ${round(tip)} ${round(top)}`;
    d += `C${round(tip + step * 0.46)} ${round(top + (height - top) * 0.38)} ${round(x + step * 0.78)} ${round(height * 0.62)} ${round(x + step)} ${round(valley)}`;
  }
  return `${d}V${height}Z`;
}
