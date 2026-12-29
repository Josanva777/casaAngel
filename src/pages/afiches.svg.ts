import type { APIRoute } from "astro";
import { burgerSvg, INGREDIENT_DEFS } from "../art/burger.ts";
import { MENU } from "../data/menu.ts";

/*
 * Las hamburguesas dibujadas de la ilustración del local: tres afiches y la de la mesa.
 * Va en un archivo aparte porque pesa más que el resto de la página, y así se descarga recién al llegar.
 */
const posters = MENU.slice(0, 3).map(({ layers }, i) => burgerSvg(layers, { x: 164 + i * 138, y: 256, width: 92, height: 106 }));
const onTheTable = MENU.slice(1, 2).map(({ layers }) => burgerSvg(layers, { x: 196, y: 416, width: 72, height: 62 }));

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 640">${INGREDIENT_DEFS}${[...posters, ...onTheTable].join("")}</svg>`;

export const GET: APIRoute = () => new Response(svg, { headers: { "Content-Type": "image/svg+xml" } });
