import type { APIRoute } from "astro";
import { resolve } from "node:path";
import sharp from "sharp";
import { monogramSvg } from "../art/monogram.ts";

const WIDTH = 1200;
const HEIGHT = 630;

const background = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
<defs><radialGradient id="ember" cx=".62" cy="1.05" r=".75">
<stop offset="0" stop-color="#ff6a1f" stop-opacity=".75"/><stop offset=".45" stop-color="#8a1f06" stop-opacity=".45"/><stop offset="1" stop-color="#080504" stop-opacity="0"/>
</radialGradient></defs>
<rect width="100%" height="100%" fill="#080504"/><rect width="100%" height="100%" fill="url(#ember)"/>
<g transform="translate(96 130) scale(2.6)">${monogramSvg("#dda75c")}</g>
</svg>`;

/** Tarjeta para compartir: el monograma y la hamburguesa de la portada sobre las brasas. */
export const GET: APIRoute = async () => {
  const burger = await sharp(resolve("src/assets/fotos/portada.webp")).resize({ width: 800 }).toBuffer();
  const png = await sharp(Buffer.from(background))
    .composite([{ input: burger, gravity: "southeast" }])
    .png({ palette: true })
    .toBuffer();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
};
