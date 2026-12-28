import { brandStyle } from "../data/map-style.ts";

/** Desde dónde llega la cámara y dónde se queda. */
const FAR = { zoom: 13.2, pitch: 0, bearing: 28 };
const NEAR = { zoom: 16.6, pitch: 56, bearing: -18 };
const FLIGHT_MS = 5200;

/** En escritorio la tarjeta tapa la izquierda del mapa: el local se centra en lo que queda libre. */
const cardSpace = (container: HTMLElement) => {
  const card = container.parentElement?.querySelector<HTMLElement>("[data-map-card]");
  const beside = matchMedia("(min-width: 861px)").matches;
  return { left: beside && card ? card.offsetLeft + card.offsetWidth : 0, top: 60, right: 0, bottom: 0 };
};

const onceVisible = (target: HTMLElement, options: IntersectionObserverInit) =>
  new Promise<void>((resolve) => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      resolve();
    }, options);
    observer.observe(target);
  });

/** Si algo falla (sin WebGL, sin conexión), queda el resplandor de fondo y la tarjeta con la dirección. */
export async function openMap(container: HTMLElement): Promise<void> {
  const pin = container.querySelector<HTMLElement>("[data-map-pin]");
  const lat = Number(container.dataset["lat"]);
  const lng = Number(container.dataset["lng"]);
  if (!pin) return;

  /* La librería pesa: se pide recién cuando el mapa está por aparecer. */
  await onceVisible(container, { rootMargin: "600px" });
  const [maplibre, worker] = await Promise.all([
    import("maplibre-gl"),
    /* Sin esto, MapLibre busca su worker en una ruta que no existe en el sitio compilado. */
    import("maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url"),
    import("maplibre-gl/dist/maplibre-gl.css"),
    document.fonts.load("20px Sansita"),
    document.fonts.load("16px 'Instrument Sans Variable'"),
  ]);
  maplibre.setWorkerUrl(worker.default);

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mouse = matchMedia("(pointer: fine)").matches;
  const center: [number, number] = [lng, lat];
  const map = new maplibre.Map({
    container,
    style: brandStyle({ lat, lng }),
    center,
    ...(still ? NEAR : FAR),
    minZoom: 11,
    maxZoom: 18.5,
    attributionControl: { compact: true },
    /* Con el dedo se arrastra directo. Con mouse también, pero la rueda baja la página hasta que se usa el mapa. */
    cooperativeGestures: mouse,
    locale: {
      "CooperativeGesturesHandler.WindowsHelpText": "Haz clic en el mapa para acercarlo con la rueda",
      "CooperativeGesturesHandler.MacHelpText": "Haz clic en el mapa para acercarlo con la rueda",
      "NavigationControl.ZoomIn": "Acercar",
      "NavigationControl.ZoomOut": "Alejar",
      "NavigationControl.ResetBearing": "Volver a orientar al norte",
    },
  });
  if (mouse) {
    container.addEventListener("mousedown", () => map.cooperativeGestures.disable());
    container.addEventListener("mouseleave", () => map.cooperativeGestures.enable());
  }

  let space = cardSpace(container);
  map.setPadding(space);
  map.addControl(new maplibre.NavigationControl({ visualizePitch: true }), "bottom-right");

  pin.hidden = false;
  new maplibre.Marker({ element: pin, anchor: "bottom" }).setLngLat(center).addTo(map);
  /* En el celular la barra del navegador dispara `resize` al bajar, y `setPadding` cortaría el vuelo. */
  addEventListener("resize", () => {
    const next = cardSpace(container);
    if (next.left === space.left) return;
    space = next;
    map.setPadding(space);
  });

  /* Se muestra apenas hay algo dibujado; el vuelo espera a que esté todo. */
  await map.once("styledata");
  container.dataset["ready"] = "";
  await map.once("load");
  if (still) return;
  await onceVisible(container, { threshold: 0.4 });
  map.flyTo({ center, ...NEAR, duration: FLIGHT_MS, essential: true });
}
