# Casa Ángel Burger

Landing de una hamburguesería de Girardota, Antioquia. Astro y TypeScript estricto. Las hamburguesas de la carta son fotos reales que se desarman capa por capa con el scroll; el fuego es un shader y las ilustraciones son SVG generado desde código.

## Ideas principales

- **Las hamburguesas son datos.** Receta y precios están en `src/data/menu.ts`; las capas fotografiadas, en `src/data/photos.ts`. El menú, los pósters y el formulario salen de ahí.
- **Los ingredientes son geometría.** `src/art/` los dibuja con curvas y aleatoriedad con semilla fija, así cada build sale idéntico. Se definen una vez en un sprite y se reutilizan con `<use>`.
- **El scroll las desarma, sin JavaScript.** Usa `animation-timeline: view()`. Donde no hay soporte, o con movimiento reducido, quedan desarmadas y legibles.
- **El fuego es WebGL, sin librerías.** `src/scripts/fire.ts` deforma ruido fractal en un shader. Se pausa fuera de pantalla, queda quieto con movimiento reducido y, sin WebGL, deja un resplandor de CSS.
- **El pedido es el único estado.** Arma el mensaje de WhatsApp y lo recuerda en el navegador.

## Estructura

| Carpeta | Qué tiene |
| --- | --- |
| `src/domain` | Reglas puras y sus tests: apilado de capas y pedido |
| `src/data` | Carta y datos del negocio |
| `src/art` | Motor de ilustración |
| `src/components` | Secciones de la página |
| `src/scripts` | Conexión entre el formulario y el dominio |

## Comandos

```sh
npm install
npm run dev
npm test
npm run check
```

## Precios

Están en `src/data/menu.ts`, por versión: sencilla, doble y combo. Si una hamburguesa no tiene una versión, se omite y no aparece en el sitio. `src/data/menu.test.ts` los compara con la carta.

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
