import { openingOf } from "../domain/scene.ts";

/** Fracción de la distancia que recorre en cada cuadro: suaviza los saltos de la rueda del mouse. */
const EASE = 0.16;

/**
 * Desarma la hamburguesa con el scroll. Va en JavaScript y no con `animation-timeline` porque
 * el minificador la mete dentro de `animation`, el navegador descarta la regla y la animación
 * se pierde solo en producción. Además, así funciona en todos los navegadores.
 */
export function playScene(scene: HTMLElement): void {
  const pinned = scene.querySelector<HTMLElement>("[data-pinned]");
  if (!pinned || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let current = -1;
  let frame = 0;

  const target = () =>
    openingOf({
      top: scene.getBoundingClientRect().top,
      height: scene.offsetHeight,
      pinnedHeight: pinned.offsetHeight,
      pinnedTop: Number.parseFloat(getComputedStyle(pinned).top) || 0,
    });

  const draw = () => {
    const goal = target();
    const near = current < 0 || Math.abs(goal - current) < 0.002;
    current = near ? goal : current + (goal - current) * EASE;
    scene.style.setProperty("--opening", current.toFixed(4));
    frame = near ? 0 : requestAnimationFrame(draw);
  };

  const request = () => {
    frame ||= requestAnimationFrame(draw);
  };

  new IntersectionObserver(([entry]) => {
    if (entry?.isIntersecting) {
      addEventListener("scroll", request, { passive: true });
    } else {
      removeEventListener("scroll", request);
    }
    request();
  }).observe(scene);
  addEventListener("resize", request);
}
