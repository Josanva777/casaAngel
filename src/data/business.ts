const PLACE_ID = "ChIJp8-EWsM7RI4RQN2fpkAaqWs";
const PLACE_QUERY = "CASA+ANGEL+BURGER";
const LOCATION = { lat: 6.3707119, lng: -75.4461523 } as const;

/** Dirección, coordenadas y horario tomados de la ficha del negocio en Google Maps. */
export const BUSINESS = {
  name: "Casa Ángel Burger",
  phone: "573246180869",
  phoneLabel: "324 618 0869",
  instagram: "https://www.instagram.com/casaangelburger/",
  instagramHandle: "@casaangelburger",
  address: "Calle 10 BB #10-09, local 106",
  city: "Girardota, Antioquia",
  hours: "Todos los días desde las 5 p. m.",
  location: LOCATION,
  maps: `https://www.google.com/maps/search/?api=1&query=${PLACE_QUERY}&query_place_id=${PLACE_ID}`,
  /** En el celular abren la app con la ruta lista; si no está instalada, su sitio web. */
  directions: {
    waze: `https://www.waze.com/ul?ll=${LOCATION.lat},${LOCATION.lng}&navigate=yes`,
    googleMaps: `https://www.google.com/maps/dir/?api=1&destination=${PLACE_QUERY}&destination_place_id=${PLACE_ID}`,
  },
} as const;
