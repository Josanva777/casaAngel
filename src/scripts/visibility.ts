/** Se cumple la primera vez que el elemento aparece en pantalla, o cerca, según `rootMargin`. */
export const onceVisible = (target: Element, options: IntersectionObserverInit): Promise<void> =>
  new Promise((resolve) => {
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some(({ isIntersecting }) => isIntersecting)) return;
      observer.disconnect();
      resolve();
    }, options);
    observer.observe(target);
  });

/** Pausa las animaciones de las secciones que no se ven: gastan batería y frenan el scroll igual. */
export function restOffscreen(sections: Iterable<Element>): void {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) target.toggleAttribute("data-asleep", !isIntersecting);
    },
    { rootMargin: "15%" },
  );
  for (const section of sections) observer.observe(section);
}
