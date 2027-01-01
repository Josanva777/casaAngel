/** Lee lo que haya en el navegador sin confiar en su forma: lo que no sirve queda vacío. */
export function parseRecord(raw: string | null): Record<string, unknown> {
  try {
    return asRecord(JSON.parse(raw ?? "{}"));
  } catch {
    return {};
  }
}

export const asRecord = (value: unknown): Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
