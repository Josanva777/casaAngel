import type { IngredientId } from "../domain/burger.ts";
import { stackLayers } from "../domain/stack.ts";
import { INGREDIENTS } from "./ingredients.ts";

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Cada ingrediente se define una sola vez; las hamburguesas lo reutilizan con `<use>`. */
export const INGREDIENT_DEFS = `<defs>${Object.entries(INGREDIENTS)
  .map(([id, { art }]) => `<g id="i-${id}">${art}</g>`)
  .join("")}</defs>`;

/** La hamburguesa armada, dentro del recuadro. Necesita `INGREDIENT_DEFS` en el mismo SVG. */
export function burgerSvg(topToBottom: readonly IngredientId[], { x, y, width, height }: Box): string {
  const stack = stackLayers(topToBottom, {
    thicknessOf: (id) => INGREDIENTS[id].thickness,
    gap: 0,
    padding: 36,
  });
  const layers = stack.layers.map(({ id, closed }, index) => {
    const shadow = index > 0 ? `<ellipse cy="${closed + 5}" rx="140" ry="31" fill="#1f0a03" opacity=".3"/>` : "";
    return `${shadow}<use href="#i-${id}" y="${closed}"/>`;
  });
  return `<svg x="${x}" y="${y}" width="${width}" height="${height}" viewBox="-196 0 392 ${stack.height}">${layers.join("")}</svg>`;
}
