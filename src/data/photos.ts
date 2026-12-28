import type { ImageMetadata } from "astro";
import { INGREDIENTS } from "../art/ingredients.ts";
import base from "../assets/capas/base.webp";
import meatPhiladelphia from "../assets/capas/carne-philadelphia.webp";
import meatMixta from "../assets/capas/carne-mixta.webp";
import meatMozzarella from "../assets/capas/carne-mozzarella.webp";
import onionClasica from "../assets/capas/cebolla-clasica.webp";
import onion from "../assets/capas/cebolla.webp";
import pork from "../assets/capas/cerdo.webp";
import berries from "../assets/capas/frutos-rojos.webp";
import lettuceClasica from "../assets/capas/lechuga-clasica.webp";
import lettuce from "../assets/capas/lechuga.webp";
import jam from "../assets/capas/mermelada.webp";
import bun from "../assets/capas/pan.webp";
import chicken from "../assets/capas/pollo.webp";
import pretzelBase from "../assets/capas/pretzel-base.webp";
import pretzel from "../assets/capas/pretzel.webp";
import creamCheese from "../assets/capas/queso-crema.webp";
import philadelphia from "../assets/capas/queso-philadelphia.webp";
import tomatoClasica from "../assets/capas/tomate-clasica.webp";
import tomato from "../assets/capas/tomate.webp";
import vegetables from "../assets/capas/vegetales.webp";
import clasicaServed from "../assets/fotos/clasica.webp";
import mixtaServed from "../assets/fotos/mixta.webp";
import philadelphiaServed from "../assets/fotos/philadelphia.webp";
import pulledPorkServed from "../assets/fotos/pulled-pork.webp";
import { INGREDIENT as I, type IngredientId } from "../domain/burger.ts";

export interface PhotoLabel {
  text: string;
  /** Altura a la que apunta, en las unidades de la foto. */
  at: number;
}

export interface PhotoLayer {
  image: ImageMetadata;
  x: number;
  y: number;
  width: number;
  height: number;
  thickness: number;
  labels: PhotoLabel[];
  /** Se pinta detrás de todo: es un pan visto desde abajo, y lo que rellena sale por delante. */
  behind: boolean;
}

export interface BurgerPhotos {
  /** La hamburguesa servida, recortada de la carta. */
  served: ImageMetadata;
  /** De arriba hacia abajo. */
  layers: PhotoLayer[];
}

const label = (id: IngredientId, at: number): PhotoLabel => ({ text: INGREDIENTS[id].label, at });

interface Placement {
  x: number;
  y: number;
  thickness?: number;
  /** Unidades de la escena por píxel de la foto. */
  scale?: number;
  behind?: boolean;
}

const layer = (
  image: ImageMetadata,
  { x, y, thickness = 0, scale = 1, behind = false }: Placement,
  labels: PhotoLabel[] = [],
): PhotoLayer => ({
  image,
  x,
  y,
  width: image.width * scale,
  height: image.height * scale,
  thickness,
  labels,
  behind,
});

/* El cerdo sale de una foto más chica, ampliada tres veces al recortarla. */
const PORK_SCALE = 0.64;

/**
 * Capas recortadas de los afiches del negocio y de la foto de la Pulled Pork en la carta.
 * Las coordenadas conservan la separación original: cada capa tapa justo lo que tapaba en la foto.
 */
export const BURGER_PHOTOS: Readonly<Record<string, BurgerPhotos>> = {
  clasica: {
    served: clasicaServed,
    layers: [
      layer(bun, { x: 86, y: 0 }, [label(I.CHEESE_BUN, 120)]),
      layer(jam, { x: 102, y: 208, thickness: 36 }, [label(I.PEPPER_JAM, 285)]),
      layer(meatMozzarella, { x: 38, y: 293, thickness: 92 }, [
        label(I.BACON, 372),
        label(I.MOZZARELLA, 428),
        label(I.PATTY, 488),
      ]),
      layer(lettuceClasica, { x: 16, y: 442, thickness: 30 }, [label(I.LETTUCE, 545)]),
      layer(tomatoClasica, { x: 98, y: 569, thickness: 38 }, [label(I.TOMATO, 645)]),
      layer(onionClasica, { x: 120, y: 670, thickness: 32 }, [label(I.ONION, 730)]),
      layer(creamCheese, { x: 111, y: 752, thickness: 34 }, [label(I.CREAM_CHEESE, 835)]),
      layer(base, { x: 73, y: 811, thickness: 92 }),
    ],
  },
  mixta: {
    served: mixtaServed,
    layers: [
      layer(bun, { x: 85, y: 0 }, [label(I.CHEESE_BUN, 120)]),
      layer(chicken, { x: 82, y: 216, thickness: 62 }, [label(I.BBQ_CHICKEN, 285)]),
      layer(meatMixta, { x: 65, y: 334, thickness: 96 }, [
        label(I.BACON, 385),
        { text: "Queso", at: 455 },
        label(I.PATTY, 532),
      ]),
      layer(onion, { x: 72, y: 497, thickness: 36 }, [label(I.ONION, 605)]),
      layer(tomato, { x: 89, y: 606, thickness: 36 }, [label(I.TOMATO, 705)]),
      layer(lettuce, { x: 27, y: 683, thickness: 42 }, [label(I.LETTUCE, 775)]),
      layer(base, { x: 70, y: 802, thickness: 92 }),
    ],
  },
  philadelphia: {
    served: philadelphiaServed,
    layers: [
      layer(bun, { x: 80, y: 0 }, [label(I.CHEESE_BUN, 120)]),
      layer(berries, { x: 112, y: 207, thickness: 26 }, [label(I.BERRY_REDUCTION, 246)]),
      layer(philadelphia, { x: 101, y: 264, thickness: 62 }, [label(I.PHILADELPHIA, 354)]),
      layer(meatPhiladelphia, { x: 65, y: 373, thickness: 96 }, [
        label(I.BACON, 442),
        { text: "Queso", at: 500 },
        label(I.PATTY, 568),
      ]),
      layer(onion, { x: 72, y: 526, thickness: 36 }, [label(I.ONION, 640)]),
      layer(tomato, { x: 89, y: 635, thickness: 36 }, [label(I.TOMATO, 734)]),
      layer(lettuce, { x: 27, y: 712, thickness: 42 }, [label(I.LETTUCE, 804)]),
      layer(base, { x: 70, y: 831, thickness: 92 }),
    ],
  },
  "pulled-pork": {
    served: pulledPorkServed,
    layers: [
      layer(pretzel, { x: 92, y: 0, scale: PORK_SCALE, behind: true }, [label(I.PRETZEL_BUN, 95)]),
      layer(pork, { x: 23, y: 200, scale: PORK_SCALE, thickness: 178 }, [
        label(I.PULLED_PORK, 252),
        label(I.MOZZARELLA, 328),
        label(I.PATTY, 382),
        label(I.BACON, 436),
      ]),
      layer(vegetables, { x: 66, y: 440, scale: PORK_SCALE, thickness: 75 }, [
        label(I.TOMATO, 490),
        label(I.ONION, 542),
        label(I.LETTUCE, 594),
      ]),
      layer(pretzelBase, { x: 114, y: 590, scale: PORK_SCALE, thickness: 38 }),
    ],
  },
};
