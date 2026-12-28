const PLACE_ID = "ChIJp8-EWsM7RI4RQN2fpkAaqWs";
const PLACE_QUERY = "CASA+ANGEL+BURGER";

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
  location: { lat: 6.3707119, lng: -75.4461523 },
  maps: `https://www.google.com/maps/search/?api=1&query=${PLACE_QUERY}&query_place_id=${PLACE_ID}`,
  directions: `https://www.google.com/maps/dir/?api=1&destination=${PLACE_QUERY}&destination_place_id=${PLACE_ID}`,
} as const;
