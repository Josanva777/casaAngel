# Casa Ángel Burger

Landing de una hamburguesería de Girardota, Antioquia. Astro, TypeScript estricto y cero imágenes: todo lo que se ve es SVG generado desde código.

## Ideas principales

- **Las hamburguesas son datos.** Cada una es una lista de ingredientes en `src/data/menu.ts`. Agregar una línea agrega la capa al dibujo, a las etiquetas, al menú y al formulario.
- **Los ingredientes son geometría.** `src/art/` los dibuja con curvas y aleatoriedad con semilla fija, así cada build sale idéntico. Se definen una vez en un sprite y se reutilizan con `<use>`.
- **El scroll las desarma, sin JavaScript.** Usa `animation-timeline: view()`. Donde no hay soporte, o con movimiento reducido, quedan desarmadas y legibles.
- **El único JavaScript es el pedido.** Arma el mensaje de WhatsApp y lo recuerda en el navegador.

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

## Deploy

GitHub Actions publica en Pages con cada push a `main`. En **Settings → Pages → Source** tiene que estar elegido **GitHub Actions**.
