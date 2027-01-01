const base = import.meta.env.BASE_URL.replace(/\/$/, "");

export const ROUTES = {
  home: `${base}/`,
  privacy: `${base}/privacidad/`,
  terms: `${base}/terminos/`,
} as const;
