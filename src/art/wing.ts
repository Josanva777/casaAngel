import { round } from "./geometry.ts";

interface FeatherRow {
  color: string;
  shade: string;
  count: number;
  /** Ángulo de la primera y la última pluma, en grados. Negativo es hacia arriba. */
  from: number;
  to: number;
  length: number;
  shrink: number;
  width: number;
}

const ROWS: readonly FeatherRow[] = [
  { color: "#FFF8EA", shade: "#FFCF5C", count: 8, from: -74, to: 22, length: 330, shrink: 0.54, width: 40 },
  { color: "#FFCB2E", shade: "#F58A0B", count: 6, from: -66, to: 24, length: 210, shrink: 0.58, width: 34 },
  { color: "#D3240C", shade: "#8E1206", count: 5, from: -58, to: 28, length: 122, shrink: 0.68, width: 30 },
];

/** Pluma con forma de llama: nace en el (0, 0) y curva la punta hacia arriba. */
function feather(length: number, width: number, color: string, shade: string): string {
  const x = (fraction: number) => round(length * fraction);
  const w = (fraction: number) => round(width * fraction);
  const body = `M0 0C${x(0.25)} ${-w(1)} ${x(0.6)} ${-w(0.9)} ${x(1)} ${-w(1.1)}C${x(0.86)} ${-w(0.2)} ${x(0.7)} ${w(0.7)} ${x(0.4)} ${w(0.7)}C${x(0.2)} ${w(0.6)} ${x(0.06)} ${w(0.4)} 0 0Z`;
  const under = `M0 0C${x(0.3)} ${w(0.35)} ${x(0.68)} ${w(0.1)} ${x(1)} ${-w(1.1)}C${x(0.86)} ${-w(0.2)} ${x(0.7)} ${w(0.7)} ${x(0.4)} ${w(0.7)}C${x(0.2)} ${w(0.6)} ${x(0.06)} ${w(0.4)} 0 0Z`;
  return `<path d="${body}" fill="${color}"/><path d="${under}" fill="${shade}"/>`;
}

/** Ala derecha con la raíz en el (0, 0). La izquierda es la misma, espejada. */
export const WING = ROWS.map(({ color, shade, count, from, to, length, shrink, width }) =>
  Array.from({ length: count }, (_, index) => {
    const progress = index / (count - 1);
    const angle = round(to + (from - to) * progress);
    const size = length * (shrink + (1 - shrink) * Math.sin(progress * Math.PI * 0.62));
    return `<g transform="rotate(${angle})">${feather(size, width, color, shade)}</g>`;
  }).join(""),
).join("");
