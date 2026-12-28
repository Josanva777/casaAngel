import { round } from "./geometry.ts";

interface FeatherRow {
  /** Colores de la pluma, de la raíz a la punta. */
  root: string;
  middle: string;
  tip: string;
  count: number;
  /** Ángulo de la primera y la última pluma, en grados. Negativo es hacia arriba. */
  from: number;
  to: number;
  length: number;
  shrink: number;
  width: number;
}

const ROWS: readonly FeatherRow[] = [
  { root: "#2A0B03", middle: "#A85A1C", tip: "#FFE2AC", count: 11, from: -78, to: 24, length: 340, shrink: 0.46, width: 26 },
  { root: "#2A0B03", middle: "#8F3A0C", tip: "#F2B562", count: 9, from: -70, to: 26, length: 226, shrink: 0.5, width: 23 },
  { root: "#1C0502", middle: "#6B1D06", tip: "#E9771F", count: 7, from: -60, to: 30, length: 132, shrink: 0.6, width: 20 },
];

/** Degradados de las plumas. Van una sola vez en los `defs` del SVG que use el ala. */
export const WING_DEFS = ROWS.map(
  ({ root, middle, tip, length }, row) =>
    `<linearGradient id="feather-${row}" gradientUnits="userSpaceOnUse" x1="0" x2="${length}"><stop offset=".08" stop-color="${root}"/><stop offset=".5" stop-color="${middle}"/><stop offset="1" stop-color="${tip}"/></linearGradient>`,
).join("");

/** Pluma con forma de llama: nace en el (0, 0) y curva la punta hacia arriba. */
function feather(length: number, width: number, row: number): string {
  const x = (fraction: number) => round(length * fraction);
  const w = (fraction: number) => round(width * fraction);
  const body = `M0 0C${x(0.25)} ${-w(1)} ${x(0.6)} ${-w(0.9)} ${x(1)} ${-w(1.1)}C${x(0.86)} ${-w(0.2)} ${x(0.7)} ${w(0.7)} ${x(0.4)} ${w(0.7)}C${x(0.2)} ${w(0.6)} ${x(0.06)} ${w(0.4)} 0 0Z`;
  const quill = `M${x(0.12)} 0C${x(0.38)} ${w(0.1)} ${x(0.72)} ${-w(0.2)} ${x(0.98)} ${-w(1.05)}`;
  return `<path d="${body}" fill="url(#feather-${row})" stroke="#140501" stroke-width="1.4"/><path d="${quill}" fill="none" stroke="#FFE9C2" stroke-opacity=".34"/>`;
}

/** Ala derecha con la raíz en el (0, 0). La izquierda es la misma, espejada. */
export const WING = ROWS.map(({ count, from, to, length, shrink, width }, row) =>
  Array.from({ length: count }, (_, index) => {
    const progress = index / (count - 1);
    const angle = round(to + (from - to) * progress);
    const size = length * (shrink + (1 - shrink) * Math.sin(progress * Math.PI * 0.62));
    return `<g transform="rotate(${angle})">${feather(size, width, row)}</g>`;
  }).join(""),
).join("");
