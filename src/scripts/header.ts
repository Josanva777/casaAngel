const COMPACT_AFTER = 40;

/** El encabezado se achica al bajar y marca, con la aureola, la sección que se está viendo. */
export function followScroll(header: HTMLElement): void {
  const links = [...header.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')];

  const compact = () => {
    header.toggleAttribute("data-compact", scrollY > COMPACT_AFTER);
  };
  addEventListener("scroll", compact, { passive: true });
  compact();

  /* Una sección sin enlace propio, como cada hamburguesa, pertenece a la última que sí lo tiene. */
  const owners = new Map<Element, string>();
  let owner = "";
  for (const section of document.querySelector("main")?.children ?? []) {
    if (links.some(({ hash }) => hash === `#${section.id}`)) owner = `#${section.id}`;
    owners.set(section, owner);
  }

  /* El margen reduce la zona observada a una línea, un poco por encima del centro. */
  const observer = new IntersectionObserver(
    (entries) => {
      const seen = entries.find(({ isIntersecting }) => isIntersecting);
      if (!seen) return;
      for (const link of links) {
        if (link.hash === owners.get(seen.target)) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      }
    },
    { rootMargin: "-40% 0px -60% 0px" },
  );
  for (const section of owners.keys()) observer.observe(section);
}
