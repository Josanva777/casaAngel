export interface Point {
  x: number;
  y: number;
}

export type Random = () => number;

/** Generador con semilla (mulberry32): el dibujo sale igual en cada build. */
export function seeded(seed: number): Random {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const between = (random: Random, min: number, max: number) => min + random() * (max - min);

export const round = (value: number) => Math.round(value * 10) / 10;

/** Curva suave por todos los puntos (Catmull-Rom convertida a Bézier). */
export function smooth(points: readonly Point[], closed = true): string {
  const count = points.length;
  const at = (index: number): Point =>
    points[closed ? (index + count) % count : Math.min(Math.max(index, 0), count - 1)]!;
  const pair = ({ x, y }: Point) => `${round(x)} ${round(y)}`;

  let path = `M${pair(at(0))}`;
  for (let i = 0; i < (closed ? count : count - 1); i++) {
    const [before, from, to, after] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1 = { x: from.x + (to.x - before.x) / 6, y: from.y + (to.y - before.y) / 6 };
    const c2 = { x: to.x - (after.x - from.x) / 6, y: to.y - (after.y - from.y) / 6 };
    path += `C${pair(c1)} ${pair(c2)} ${pair(to)}`;
  }
  return closed ? `${path}Z` : path;
}

export interface BlobOptions {
  rx: number;
  ry: number;
  cx?: number;
  cy?: number;
  /** Cantidad de puntos del contorno. */
  points?: number;
  /** Irregularidad del borde, como fracción del radio. */
  wobble?: number;
}

/** Disco irregular visto en perspectiva. */
export function blob(random: Random, options: BlobOptions): Point[] {
  const { rx, ry, cx = 0, cy = 0, points = 18, wobble = 0.05 } = options;
  return Array.from({ length: points }, (_, i) => {
    const angle = (i / points) * Math.PI * 2;
    const radius = 1 + between(random, -wobble, wobble);
    return { x: cx + Math.cos(angle) * rx * radius, y: cy + Math.sin(angle) * ry * radius };
  });
}

/** Silueta de un disco con espesor: el borde de atrás sube y el de adelante queda abajo. */
export function extrude(points: readonly Point[], thickness: number): Point[] {
  const middle = points.reduce((sum, { y }) => sum + y, 0) / points.length;
  return points.map(({ x, y }) => ({ x, y: y > middle ? y : y - thickness }));
}

export const lift = (points: readonly Point[], by: number): Point[] =>
  points.map(({ x, y }) => ({ x, y: y - by }));

/** Punto al azar dentro de una elipse. */
export function inside(random: Random, rx: number, ry: number): Point {
  const angle = random() * Math.PI * 2;
  const radius = Math.sqrt(random());
  return { x: Math.cos(angle) * rx * radius, y: Math.sin(angle) * ry * radius };
}

export const times = (count: number, draw: (index: number) => string): string =>
  Array.from({ length: count }, (_, index) => draw(index)).join("");
