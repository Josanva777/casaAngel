import type { APIRoute } from "astro";
import sharp from "sharp";
import { INGREDIENTS } from "../art/ingredients.ts";
import { flames, FLAMES_WIDTH } from "../art/flames.ts";
import { WING } from "../art/wing.ts";
import { ANGEL_LAYERS } from "../data/menu.ts";
import { INGREDIENT } from "../domain/burger.ts";
import { stackLayers } from "../domain/stack.ts";

const [, ...burger] = ANGEL_LAYERS;
const { layers, height } = stackLayers(burger, {
  thicknessOf: (id) => INGREDIENTS[id].thickness,
  gap: 0,
  padding: 0,
});

const at = (y: number, art: string) => `<g transform="translate(0 ${y})">${art}</g>`;

/** Tarjeta para compartir: la misma hamburguesa del sitio, convertida a PNG en el build. */
const card = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="#ff6414"/>
<circle cx="600" cy="350" r="300" fill="#ff8426"/>
<g transform="translate(0 420) scale(${1200 / FLAMES_WIDTH} 1)">
<path d="${flames(21, 9, 210)}" fill="#d3240c"/><path d="${flames(34, 13, 210)}" fill="#170b07"/></g>
<g transform="translate(600 325)">
<g transform="translate(96 100)">${WING}</g><g transform="translate(-96 100) scale(-1 1)">${WING}</g>
${layers.map(({ id, closed }) => at(250 - height + closed, INGREDIENTS[id].art)).join("")}
${at(-62, INGREDIENTS[INGREDIENT.ONION_RING].art)}
</g></svg>`;

export const GET: APIRoute = async () => {
  const png = await sharp(Buffer.from(card)).png({ palette: true }).toBuffer();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
};
