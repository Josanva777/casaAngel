/** Tramos del recorrido: primero se ve entera, después se abre y al final queda abierta para leerla. */
const WHOLE_UNTIL = 0.16;
const OPEN_FROM = 0.78;

export interface SceneBox {
  /** Distancia del borde superior de la escena al de la ventana. */
  top: number;
  height: number;
  /** Alto del bloque que queda fijo y a qué distancia del borde superior se fija. */
  pinnedHeight: number;
  pinnedTop: number;
}

const clamp = (value: number) => Math.min(Math.max(value, 0), 1);

/** Cuánto se desarmó la hamburguesa según el scroll: 0 es completa, 1 es por ingredientes. */
export function openingOf({ top, height, pinnedHeight, pinnedTop }: SceneBox): number {
  const travel = height - pinnedHeight;
  if (travel <= 0) return 1;
  const scrolled = clamp((pinnedTop - top) / travel);
  const opening = clamp((scrolled - WHOLE_UNTIL) / (OPEN_FROM - WHOLE_UNTIL));
  return opening * opening * (3 - 2 * opening);
}
