import type { IngredientId } from "./burger.ts";

export interface PlacedLayer {
  id: IngredientId;
  /** Posición de la base de la capa con la hamburguesa armada. */
  closed: number;
  /** Posición de la base de la capa con la hamburguesa desarmada. */
  open: number;
  /** Centro visual de la capa desarmada, para alinear su etiqueta. */
  center: number;
}

export interface Stack {
  height: number;
  /** De abajo hacia arriba: el orden en que se pinta. */
  layers: PlacedLayer[];
}

export interface StackOptions {
  thicknessOf: (id: IngredientId) => number;
  gap: number;
  padding: number;
}

/**
 * Apila las capas una sobre otra y calcula dos posiciones para cada una:
 * armada (sin espacio entre capas) y desarmada (con `gap` de separación).
 * Las dos quedan centradas en el mismo alto, así la animación no desplaza la escena.
 */
export function stackLayers(
  topToBottom: readonly IngredientId[],
  { thicknessOf, gap, padding }: StackOptions,
): Stack {
  const bottomUp = [...topToBottom].reverse();
  const solid = bottomUp.reduce((sum, id) => sum + thicknessOf(id), 0);
  const spread = gap * Math.max(bottomUp.length - 1, 0);
  const height = solid + spread + padding * 2;

  let below = 0;
  const layers = bottomUp.map((id, index) => {
    const thickness = thicknessOf(id);
    const closed = height - padding - spread / 2 - below;
    const open = height - padding - gap * index - below;
    below += thickness;
    return { id, closed, open, center: open - thickness / 2 };
  });

  return { height, layers };
}

export interface PhotoSlab {
  /** Posición y alto en la foto original, con la hamburguesa desarmada. */
  y: number;
  height: number;
  /** Cuánto levanta a la capa de encima cuando está armada. */
  thickness: number;
}

/**
 * Cuánto se mueve cada capa fotografiada, desde su lugar en la foto, para armar la hamburguesa.
 * Recibe y devuelve las capas de arriba hacia abajo. El recorrido se reparte entre los dos
 * extremos, así la hamburguesa se cierra hacia el centro de la escena.
 */
export function closingOffsets(topToBottom: readonly PhotoSlab[]): number[] {
  const base = topToBottom.at(-1);
  if (!base) return [];

  let resting = base.y + base.height;
  const offsets = [...topToBottom].reverse().map(({ y, height, thickness }) => {
    const offset = resting - (y + height);
    resting -= thickness;
    return offset;
  });
  const travel = offsets.at(-1)!;
  return offsets.reverse().map((offset) => offset - travel / 2);
}
