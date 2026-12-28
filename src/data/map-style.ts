import type { ExpressionSpecification, StyleSpecification } from "maplibre-gl";

/* Los colores del sitio, repartidos por lo que importa para llegar: calles en dorado, lo demás a oscuras. */
const COLOR = {
  ground: "#0b0705",
  green: "#17160b",
  park: "#22200f",
  water: "#2c1a10",
  block: "#110b07",
  path: "#3a2817",
  street: "#5b3d20",
  avenue: "#9a6d3c",
  highway: "#dda75c",
  wall: "#45290f",
  roof: "#7a4c1f",
  ember: "#ff6a1f",
  halo: "#080504",
  label: "#c9b8a3",
  place: "#f7ecdb",
} as const;

const SOURCE = "openmaptiles";
const PLACE_SOURCE = "place";

const NAME: ExpressionSpecification = ["coalesce", ["get", "name:es"], ["get", "name"]];

const byZoom = (...stops: number[]): ExpressionSpecification =>
  ["interpolate", ["exponential", 1.6], ["zoom"], ...stops] as unknown as ExpressionSpecification;

const isClass = (...classes: string[]): ExpressionSpecification => ["in", ["get", "class"], ["literal", classes]];

interface Coordinates {
  lat: number;
  lng: number;
}

/**
 * Mapa real (OpenStreetMap, servido gratis y sin clave por OpenFreeMap) con los colores y la
 * tipografía de la marca. Sin `glyphs`, MapLibre escribe con las fuentes que ya cargó la página.
 */
export const brandStyle = ({ lat, lng }: Coordinates): StyleSpecification => ({
  version: 8,
  sources: {
    [SOURCE]: { type: "vector", url: "https://tiles.openfreemap.org/planet" },
    [PLACE_SOURCE]: {
      type: "geojson",
      data: { type: "Feature", properties: {}, geometry: { type: "Point", coordinates: [lng, lat] } },
    },
  },
  light: { anchor: "viewport", color: "#ffffff", intensity: 0.4, position: [1.2, 200, 40] },
  layers: [
    { id: "ground", type: "background", paint: { "background-color": COLOR.ground } },
    {
      id: "landcover",
      type: "fill",
      source: SOURCE,
      "source-layer": "landcover",
      paint: { "fill-color": COLOR.green, "fill-opacity": 0.8 },
    },
    {
      id: "blocks",
      type: "fill",
      source: SOURCE,
      "source-layer": "landuse",
      paint: { "fill-color": COLOR.block },
    },
    { id: "park", type: "fill", source: SOURCE, "source-layer": "park", paint: { "fill-color": COLOR.park } },
    { id: "water", type: "fill", source: SOURCE, "source-layer": "water", paint: { "fill-color": COLOR.water } },
    {
      id: "waterway",
      type: "line",
      source: SOURCE,
      "source-layer": "waterway",
      paint: { "line-color": COLOR.water, "line-width": byZoom(12, 1, 18, 9) },
    },
    {
      id: "glow",
      type: "circle",
      source: PLACE_SOURCE,
      paint: {
        "circle-color": COLOR.ember,
        "circle-opacity": 0.5,
        "circle-blur": 1,
        "circle-radius": byZoom(12, 30, 17, 210),
        "circle-pitch-alignment": "map",
      },
    },
    {
      id: "paths",
      type: "line",
      source: SOURCE,
      "source-layer": "transportation",
      filter: isClass("path", "track"),
      paint: { "line-color": COLOR.path, "line-width": byZoom(14, 0.6, 18, 3) },
    },
    {
      id: "streets",
      type: "line",
      source: SOURCE,
      "source-layer": "transportation",
      filter: isClass("minor", "service", "tertiary"),
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": COLOR.street, "line-width": byZoom(12, 0.6, 15, 2.5, 18, 15) },
    },
    {
      id: "avenues",
      type: "line",
      source: SOURCE,
      "source-layer": "transportation",
      filter: isClass("secondary", "primary"),
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": COLOR.avenue, "line-width": byZoom(10, 0.8, 15, 4, 18, 20) },
    },
    {
      id: "highways",
      type: "line",
      source: SOURCE,
      "source-layer": "transportation",
      filter: isClass("motorway", "trunk"),
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": COLOR.highway, "line-width": byZoom(8, 0.8, 15, 5, 18, 24) },
    },
    {
      id: "buildings",
      type: "fill-extrusion",
      source: SOURCE,
      "source-layer": "building",
      minzoom: 14,
      paint: {
        "fill-extrusion-color": [
          "interpolate",
          ["linear"],
          ["coalesce", ["get", "render_height"], 6],
          0,
          COLOR.wall,
          20,
          COLOR.roof,
        ],
        "fill-extrusion-height": ["coalesce", ["get", "render_height"], 6],
        "fill-extrusion-base": ["coalesce", ["get", "render_min_height"], 0],
        "fill-extrusion-opacity": 0.88,
      },
    },
    {
      id: "street-names",
      type: "symbol",
      source: SOURCE,
      "source-layer": "transportation_name",
      minzoom: 14.5,
      layout: {
        "symbol-placement": "line",
        "text-field": NAME,
        "text-font": ["Instrument Sans Variable"],
        "text-size": byZoom(14, 11, 18, 16),
      },
      paint: { "text-color": COLOR.label, "text-halo-color": COLOR.halo, "text-halo-width": 1.6 },
    },
    {
      id: "place-names",
      type: "symbol",
      source: SOURCE,
      "source-layer": "place",
      layout: {
        "text-field": NAME,
        "text-font": ["Sansita"],
        "text-size": byZoom(10, 16, 16, 30),
        "text-max-width": 7,
      },
      paint: { "text-color": COLOR.place, "text-halo-color": COLOR.halo, "text-halo-width": 1.8 },
    },
  ],
});
