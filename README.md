# Casa Ángel Burger

Landing de una hamburguesería de Girardota, Antioquia. Astro y TypeScript estricto. Las hamburguesas de la carta son fotos reales que se desarman capa por capa con el scroll; el fuego es un shader y las ilustraciones son SVG generado desde código.

## Ideas principales

- **Las hamburguesas son datos.** Receta y precios están en `src/data/menu.ts`; las capas fotografiadas, en `src/data/photos.ts`. El menú, los pósters y el formulario salen de ahí.
- **Los ingredientes son geometría.** `src/art/` los dibuja con curvas y aleatoriedad con semilla fija, así cada build sale idéntico. Se definen una vez y se reutilizan con `<use>`, en `/afiches.svg`: un archivo aparte que se descarga recién al llegar al local.
- **El scroll las desarma.** La hamburguesa queda fija en pantalla: llega completa y se abre en ingredientes. `src/domain/scene.ts` traduce el scroll a apertura y `src/scripts/scene.ts` lo aplica. No usa `animation-timeline` porque el minificador la fusiona dentro de `animation` y la animación se pierde solo en producción. Sin JavaScript, o con movimiento reducido, quedan desarmadas y legibles.
- **El fuego es WebGL, sin librerías.** `src/scripts/fire.ts` deforma ruido fractal en un shader. Se pausa fuera de pantalla, queda quieto con movimiento reducido y, sin WebGL, deja un resplandor de CSS.
- **Se adapta al equipo.** `src/scripts/pace.ts` mide los cuadros reales: si el celular no da abasto, primero baja la resolución del fuego y después lo deja quieto, sin vidrios ni adornos en movimiento. Las animaciones de lo que no se ve quedan en pausa.
- **Funciona en navegadores viejos.** Los estilos se compilan para Safari 15 y Chrome 95 (`cssTarget` en `astro.config.ts`), y lo que esos navegadores no conocen tiene alternativa.
- **El pedido es el único estado.** Son cuatro pasos (hamburguesa, bebida, entrega y pago) que arman el mensaje de WhatsApp a la vista. Cada hamburguesa elegida tiene una caja de texto para quitar o agregar algo, y la nota viaja debajo de ella en el mensaje.
- **El pedido guardado no se impone.** Durante una hora sigue puesto; después se aparta y un aviso ofrece recuperarlo, igual que al volver de WhatsApp o al vaciarlo. A las 12 horas los productos se borran y quedan solo los datos de entrega. Los plazos están en `src/domain/saved-order.ts`.
- **El mapa es real y tiene los colores de la marca.** MapLibre con datos de OpenStreetMap servidos por OpenFreeMap, sin clave. El estilo está en `src/data/map-style.ts`; la librería se descarga recién al acercarse a la sección, y con ahorro de datos o una red 2G, solo si la piden. Se arrastra con el mouse o con un dedo, y "Cómo llegar" abre la ruta en Waze o en Google Maps.

## Estructura

| Carpeta | Qué tiene |
| --- | --- |
| `src/domain` | Reglas puras y sus tests: capas, pedido, horario, permisos y medición |
| `src/data` | Carta, datos del negocio, datos legales y estilo del mapa |
| `src/art` | Motor de ilustración |
| `src/components` | Secciones de la página |
| `src/scripts` | Lo que corre en el navegador: pedido, scroll, fuego, mapa y medición |

## Comandos

```sh
npm install
npm run dev
npm test
npm run check
```

## Precios

Están en `src/data/menu.ts`, por versión: sencilla, doble y combo. Si una hamburguesa no tiene una versión, se omite y no aparece en el sitio. Ahí también está lo que incluye el combo. `src/data/menu.test.ts` los compara con la carta.

Las bebidas están en `src/data/drinks.ts`: precio, tamaño y los colores con los que se dibuja cada botella.

## Horario y domicilio

Están en `src/data/business.ts`. De `schedule` salen el horario del local, el aviso de "Abierto ahora" y lo que lee Google; un día que no figura ahí es un día sin servicio, y `dayOff` lo dice con palabras. El aviso usa siempre la hora de Colombia. `urbanDeliveryFee` se suma al pedido en la zona urbana; para las veredas, el mensaje dice que el costo lo define el domiciliario.

## Datos legales y privacidad

- **Quién responde:** `src/data/legal.ts` tiene el titular, el NIT y el correo que pide la ley. Sin NIT o sin correo el sitio no compila: es a propósito, para no publicar una política incompleta. El titular va con el nombre de la persona o empresa dueña del NIT; mientras esté vacío, no se muestra.
- **Páginas:** `/privacidad/` (Ley 1581 de 2012 y Decreto 1377 de 2013) y `/terminos/` (artículos 47, 50 y 51 de la Ley 1480 de 2011, con los cambios de la Ley 2439 de 2024). Al cambiar para qué se usan los datos, actualiza `IN_FORCE_SINCE`: vuelve a pedir permiso para las cookies.
- **Reclamos:** el botón de `/terminos/#reclamos` abre WhatsApp con un radicado hecho con la fecha y la hora (`src/domain/claim.ts`).
- **Seguridad:** `vercel.json` agrega los encabezados de seguridad. GitHub Pages no permite configurarlos.

### Google Analytics

Se activa con `ANALYTICS_ID` en `src/data/legal.ts`. Vacío, no hay medición, ni aviso, ni mención en la política. En desarrollo el aviso se ve, pero nada sale hacia Google.

- Hasta que el visitante acepta no se descarga nada de Google ni se guarda ninguna cookie. Al retirar el permiso, se borran.
- Los eventos están en `src/domain/measure.ts` y usan los nombres que recomienda Google, así los informes de comercio electrónico se arman solos: `add_to_cart`, `begin_checkout`, `add_shipping_info`, `add_payment_info` y `purchase`. **`purchase` es un pedido que pasó a WhatsApp, no una venta confirmada.**
- Ningún evento lleva nombre, dirección ni notas. El enlace de WhatsApp sí los tiene escritos, y Google anota a dónde van los enlaces externos: por eso `src/scripts/order.ts` atiende ese clic antes que nadie y no lo deja seguir.
- En la cuenta de Google: no activar Google Signals y, en **Ocultación de datos**, agregar el parámetro `text` como segunda barrera.

## Fotos

- `src/assets/fotos`: las hamburguesas servidas, recortadas de la carta.
- `src/assets/capas`: cada ingrediente recortado con transparencia, a partir de los afiches del negocio. `src/data/photos.ts` dice dónde va cada capa y qué etiqueta lleva.

Para cambiar una capa, reemplaza su `.webp` y ajusta `x`, `y` y `thickness` (cuánto levanta a la de encima cuando la hamburguesa está armada).

## Deploy

### Vercel

Importá el repositorio en Vercel y elegí como **Root Directory** la carpeta que contiene `package.json`. `vercel.json` configura Astro, la instalación con `npm ci`, el build con `npm run build` y la salida `dist`.

El sitio se publica en `/`, sin el prefijo `/casaAngel`, para que los estilos, las fuentes, los scripts y las imágenes usen la ruta correcta. Es un sitio estático y no requiere un adaptador de servidor.

La URL canónica y la imagen para compartir usan `VERCEL_PROJECT_PRODUCTION_URL`, o `VERCEL_URL` si la primera no está disponible. Vercel proporciona esas variables sin `https://`; no hace falta escribir el dominio en el código. Mantené habilitada **Automatically expose System Environment Variables** en la configuración de variables de entorno del proyecto. En desarrollo local se usa `http://localhost:4321`.

Después de subir estos cambios a la rama de producción conectada a Vercel, verificá el nuevo despliegue en `/`: los recursos deben cargarse sin el prefijo `/casaAngel`. Volver a desplegar un commit anterior no incorpora la corrección.

Referencia: [variables de entorno del sistema de Vercel](https://vercel.com/docs/environment-variables/system-environment-variables).

### GitHub Pages

GitHub Actions conserva la publicación en Pages con cada push a `main`, pasando explícitamente su dominio y el prefijo `/casaAngel` al build. En **Settings → Pages → Source** tiene que estar elegido **GitHub Actions**.
