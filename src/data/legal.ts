/**
 * Quién responde por el negocio ante la ley, tal como figura en el RUT.
 * Sin NIT o sin correo el sitio no compila, así no se publica una política a medias.
 * El titular es la persona o la empresa dueña del NIT, no el nombre comercial. Vacío, no se muestra.
 */
const HOLDER: string = "Juan Esteban Serna Restrepo";
const TAX_ID: string = "1007306320-3";
const EMAIL: string = "casaangelcompany@gmail.com";

/**
 * El ID de medición de Google Analytics, que empieza por "G-". Es público: viaja en la página.
 * Vacío, el sitio no mide nada, y el aviso de cookies y lo que dice la política no aparecen.
 */
export const ANALYTICS_ID: string = "G-TVBZPTLGCV";

/** En desarrollo se ve el aviso, para poder revisarlo, pero nada sale hacia Google. */
export const MEASURES_VISITS = ANALYTICS_ID !== "" || import.meta.env.DEV;

/** Desde cuándo rigen la política y los términos. Al cambiarla se vuelve a pedir permiso para las cookies. */
export const IN_FORCE_SINCE = "2027-01-01";

export const OWNER = {
  name: HOLDER,
  taxId: required(TAX_ID, "el NIT"),
  email: required(EMAIL, "el correo"),
} as const;

function required(value: string, label: string): string {
  if (value) return value;
  if (import.meta.env.PROD) throw new Error(`Falta ${label} en src/data/legal.ts`);
  return `[Falta ${label}]`;
}
