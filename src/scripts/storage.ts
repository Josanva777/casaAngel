export const STORED = {
  ORDER: "casa-angel:pedido",
  COOKIES: "casa-angel:cookies",
} as const;

export type StoredKey = (typeof STORED)[keyof typeof STORED];

/** En modo privado el almacenamiento puede fallar: la página funciona igual, solo no recuerda. */
const attempt = <T>(action: () => T): T | null => {
  try {
    return action();
  } catch {
    return null;
  }
};

export const storage = {
  read: (key: StoredKey): string | null => attempt(() => localStorage.getItem(key)),
  write: (key: StoredKey, value: string): void => void attempt(() => localStorage.setItem(key, value)),
  remove: (key: StoredKey): void => void attempt(() => localStorage.removeItem(key)),
};
