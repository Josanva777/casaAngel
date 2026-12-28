import type { APIRoute } from "astro";
import { monogramSvg } from "../art/monogram.ts";

const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-29 -2 148 148"><rect x="-29" y="-2" width="148" height="148" rx="30" fill="#080504"/><g transform="translate(9 14) scale(.8)">${monogramSvg("#dda75c")}</g></svg>`;

export const GET: APIRoute = () =>
  new Response(icon, { headers: { "Content-Type": "image/svg+xml" } });
