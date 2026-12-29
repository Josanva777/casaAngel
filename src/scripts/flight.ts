const FLIGHT_MS = 880;
/** Ancho con el que entra en el botón del encabezado. */
const LANDING_WIDTH = 28;
/** Escala con la que asoma del botón cuando la hamburguesa no está a la vista. */
const SPROUT = 0.12;

const middle = ({ left, top, width, height }: DOMRect) => ({ x: left + width / 2, y: top + height / 2 });

const isOnScreen = (element: Element) => {
  const { x, y } = middle(element.getBoundingClientRect());
  return x > 0 && x < innerWidth && y > 0 && y < innerHeight;
};

/**
 * Lleva una copia de la hamburguesa hasta el destino y termina cuando aterriza.
 * Despega de donde se la ve; si quedó fuera de la pantalla, sale del botón que se tocó.
 */
export async function fly(burger: HTMLElement, button: Element, target: Element): Promise<void> {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const visible = isOnScreen(burger);
  const start = (visible ? burger : button).getBoundingClientRect();
  const from = middle(start);
  const to = middle(target.getBoundingClientRect());
  const width = burger.offsetWidth;
  if (width === 0) return;
  const scale = visible ? start.width / width : SPROUT;
  const cruise = visible ? scale * 0.86 : Math.min(1, 170 / width);

  const flight = document.createElement("div");
  flight.className = "flight";
  flight.setAttribute("aria-hidden", "true");
  flight.style.cssText = `left:${from.x - width / 2}px;top:${from.y - burger.offsetHeight / 2}px;width:${width}px`;
  const body = document.createElement("div");
  body.append(burger.cloneNode(true));
  flight.append(body);
  document.body.append(flight);

  /* Cada eje lleva su propio ritmo: de esa diferencia sale la curva. */
  flight.animate([{ transform: "none" }, { transform: `translateX(${to.x - from.x}px)` }], {
    duration: FLIGHT_MS,
    easing: "cubic-bezier(0.4, 0, 0.7, 1)",
    fill: "forwards",
  });
  const climb = body.animate(
    [
      { transform: `scale(${scale})`, opacity: 0, easing: "ease-out" },
      { transform: `translateY(-12px) scale(${cruise}) rotate(3deg)`, opacity: 1, offset: 0.24, easing: "cubic-bezier(0.5, 0, 0.6, 1)" },
      { transform: `translateY(${to.y - from.y}px) scale(${LANDING_WIDTH / width}) rotate(-16deg)`, opacity: 1 },
    ],
    { duration: FLIGHT_MS, fill: "forwards" },
  );
  /* Si el navegador cancela la animación, el resultado es el mismo. */
  await climb.finished.catch(() => undefined);
  flight.remove();

  target.animate(
    [
      { transform: "scale(1)", filter: "brightness(1)" },
      { transform: "scale(1.13)", filter: "brightness(1.45)", offset: 0.35 },
      { transform: "scale(1)", filter: "brightness(1)" },
    ],
    { duration: 420, easing: "ease-out" },
  );
}
