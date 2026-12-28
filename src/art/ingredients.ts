import { INGREDIENT as I, type IngredientId } from "../domain/burger.ts";
import {
  between,
  blob,
  extrude,
  inside,
  lift,
  round,
  seeded,
  smooth,
  times,
  type Point,
} from "./geometry.ts";

/**
 * Cada ingrediente se dibuja alrededor del (0, 0), que es el centro de su base.
 * La luz viene de arriba a la izquierda. `thickness` es cuánto levanta a la capa de encima.
 */
export interface Ingredient {
  label: string;
  thickness: number;
  art: string;
}

const path = (d: string, fill: string, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`;

const line = (d: string, stroke: string, width: number, extra = "") =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" ${extra}/>`;

const clipped = (id: string, shape: string, content: string) =>
  `<clipPath id="${id}"><path d="${shape}"/></clipPath><g clip-path="url(#${id})">${content}</g>`;

/* ---------- Panes ---------- */

const DOME =
  "M-153 -20C-160 -88 -92 -124 0 -124C92 -124 160 -88 153 -20C150 10 82 27 0 27C-82 27 -150 10 -153 -20Z";
const DOME_SHADE =
  "M170 -90C150 -30 60 0 -60 4C-110 5 -140 -4 -160 -14L-160 40H170Z";

function cheeseBun(): string {
  const random = seeded(11);
  const crust = times(120, () => {
    const { x, y } = inside(random, 150, 66);
    const size = between(random, 2.5, 10);
    const shape = blob(random, {
      cx: x,
      cy: y - 58,
      rx: size * 1.5,
      ry: size * 0.62,
      points: 7,
      wobble: 0.42,
    });
    const color = ["#C4501C", "#DB7A2E", "#A83C14", "#E9A04E"][Math.floor(random() * 4)]!;
    return path(smooth(shape), color);
  });
  const melted = times(12, () => {
    const { x, y } = inside(random, 120, 50);
    const shape = blob(random, { cx: x, cy: y - 64, rx: 24, ry: 8, points: 9, wobble: 0.35 });
    return path(smooth(shape), "#FFE9BC");
  });
  return clipped(
    "dome",
    DOME,
    path(DOME, "#F6D59A") +
      melted +
      crust +
      path(DOME_SHADE, "#7A2A08", 'opacity=".24"') +
      line("M-128 -66C-108 -96 -66 -110 -22 -113", "#FFF6DF", 9, 'opacity=".75"'),
  );
}

function briocheBun(): string {
  const cut = "M-8 -122C2 -98 4 -70 -6 -34C-16 -66 -18 -98 -8 -122Z";
  const cross = "M-96 -84C-52 -90 38 -92 92 -78C44 -72 -48 -70 -96 -84Z";
  return clipped(
    "brioche",
    DOME,
    path(DOME, "#A9441A") +
      path("M-160 -30C-150 -110 -70 -130 0 -128C-70 -112 -118 -80 -120 -20Z", "#D2682C") +
      path(cross, "#F7DDA6") +
      path(cut, "#F7DDA6") +
      path(DOME_SHADE, "#3E0F04", 'opacity=".34"') +
      line("M-126 -62C-112 -88 -84 -101 -56 -106", "#FFE3BE", 9, 'opacity=".85"') +
      line("M44 -108C64 -105 80 -99 92 -92", "#FFE3BE", 6, 'opacity=".55"'),
  );
}

function bunBase(seed: number, side: string, crumb: string): string {
  const random = seeded(seed);
  const rim = blob(random, { rx: 146, ry: 34, points: 22, wobble: 0.015 });
  const body = smooth(extrude(rim, 46));
  const spots = times(20, () => {
    const shape = blob(random, {
      cx: between(random, -140, 140),
      cy: between(random, -10, 30),
      rx: between(random, 6, 20),
      ry: between(random, 3, 6),
      points: 8,
      wobble: 0.3,
    });
    return path(smooth(shape), "#C4672A", 'opacity=".45"');
  });
  const toast = times(34, () => {
    const { x, y } = inside(random, 128, 24);
    return `<ellipse cx="${round(x)}" cy="${round(y - 46)}" rx="${round(between(random, 3, 11))}" ry="2.4" fill="#A65420" opacity=".6"/>`;
  });
  return (
    clipped(
      `base-${seed}`,
      body,
      path(body, side) +
        spots +
        path("M160 -50C120 10 20 22 -110 20L-120 60H170Z", "#6B2407", 'opacity=".26"'),
    ) +
    path(smooth(lift(rim, 46)), "#8E3F14") +
    path(smooth(blob(random, { rx: 134, ry: 27, cy: -46, wobble: 0.03 })), crumb) +
    toast
  );
}

/* ---------- Proteínas ---------- */

function patty(): string {
  const random = seeded(29);
  const rim = blob(random, { rx: 154, ry: 40, points: 30, wobble: 0.045 });
  const body = smooth(extrude(rim, 30));
  const grain = times(64, () => {
    const { x, y } = inside(random, 150, 46);
    const color = random() > 0.55 ? "#8A3F1D" : "#2E1009";
    const shape = blob(random, {
      cx: x,
      cy: y - 8,
      rx: between(random, 5, 15),
      ry: between(random, 3, 7),
      points: 7,
      wobble: 0.35,
    });
    return path(smooth(shape), color, 'opacity=".7"');
  });
  const shine = times(9, () => {
    const x = between(random, -130, 60);
    const y = between(random, 4, 26);
    return line(`M${round(x)} ${round(y)}q9 4 18 2`, "#E08A55", 4, 'opacity=".75"');
  });
  return (
    clipped("patty", body, path(body, "#5A2512") + grain + shine) +
    path(smooth(lift(rim, 30)), "#74331A", 'opacity=".55"')
  );
}

function bacon(): string {
  const strip = (offset: number, phase: number, tilt: number) => {
    const wave = (shift: number): Point[] =>
      Array.from({ length: 14 }, (_, i) => {
        const x = -182 + i * 28;
        return { x, y: offset + shift + Math.sin(i * 1.15 + phase) * 9 + (x / 182) * tilt };
      });
    const outline = (top: number, bottom: number) =>
      smooth([...wave(top), ...wave(bottom).reverse()]);
    return (
      path(outline(-13, 17), "#7E1710") +
      path(outline(-15, 12), "#C93A26") +
      path(outline(-9, -3), "#FFC2A1") +
      path(outline(3, 7), "#F39A78") +
      line(smooth(wave(-13), false), "#F0684C", 2.5)
    );
  };
  return strip(-22, 0.4, -9) + strip(2, 2.3, 8);
}

function shreds(
  seed: number,
  colors: readonly string[],
  under: string,
  shine: string,
  count: number,
): string {
  const random = seeded(seed);
  const heap = blob(random, { rx: 132, ry: 30, cy: -6, points: 24, wobble: 0.06 });
  const strands = Array.from({ length: count }, () => {
    const { x, y } = inside(random, 134, 42);
    return { x, y: y - 20 + (x / 134) ** 2 * 14 };
  })
    .sort((a, b) => a.y - b.y)
    .map(({ x, y }, index) => {
      const length = between(random, 24, 58);
      const slope = between(random, -13, 13);
      const bend = between(random, -15, 9);
      const width = between(random, 8, 15);
      const start = `M${round(x - length / 2)} ${round(y - slope / 2)}`;
      const d = `${start}q${round(length / 2)} ${round(bend)} ${round(length)} ${round(slope)}`;
      return (
        line(d, under, round(width + 4)) +
        line(d, colors[index % colors.length]!, round(width)) +
        (index % 3 === 0 ? line(d, shine, 2.5, 'transform="translate(-1 -3)" opacity=".7"') : "")
      );
    })
    .join("");
  return path(smooth(extrude(heap, 14)), under) + strands;
}

/* ---------- Quesos ---------- */

function meltedCheese(color: string, shade: string, light: string): string {
  const sheet =
    "M-162 -8C-156 -38 -70 -46 0 -46C74 -46 156 -36 162 -6C164 10 148 16 134 17C129 42 109 42 104 24C82 33 60 32 46 33C41 66 15 66 10 36C-20 38 -46 36 -62 31C-69 55 -93 53 -97 27C-130 22 -162 14 -162 -8Z";
  return (
    path(sheet, shade, 'transform="translate(0 5)"') +
    path(sheet, color) +
    line("M-138 -8C-116 -28 -62 -34 -10 -35", light, 7, 'opacity=".8"') +
    line("M22 38v12M-82 30v8M116 22v8", light, 5, 'opacity=".9"')
  );
}

function philadelphiaBlock(): string {
  return (
    path("M-126 -20L-30 22L-30 -10L-122 -50Z", "#EADFD0") +
    path("M-30 22L128 -6Q134 -8 134 -14L130 -38L-30 -10Z", "#D5C6B8") +
    path("M-122 -50Q-126 -54 -118 -56L22 -74Q30 -75 38 -72L128 -42Q134 -38 126 -36L-26 -9Q-32 -8 -38 -11Z", "#FFFBF2") +
    line("M-92 -51L20 -65", "#FFFFFF", 6) +
    line("M2 6l36 -7M66 -3l30 -6", "#BFAE9F", 3)
  );
}

function creamCheese(): string {
  const random = seeded(41);
  const rim = blob(random, { rx: 138, ry: 32, points: 20, wobble: 0.04 });
  const ridges = [-20, -4, 10].map((y, i) =>
    line(
      `M${-110 + i * 6} ${y}C-60 ${y + 17} 50 ${y + 18} ${112 - i * 8} ${y - 1}`,
      i === 1 ? "#FFFFFF" : "#D9BE92",
      i === 1 ? 5 : 4,
    ),
  );
  return (
    path(smooth(extrude(rim, 24)), "#EFD9B4") +
    path(smooth(lift(rim, 24)), "#FFF1D6") +
    ridges.join("")
  );
}

/* ---------- Vegetales ---------- */

function lettuce(): string {
  const leaf = (seed: number, rx: number, ry: number, cy: number, folds: number) => {
    const random = seeded(seed);
    // Cada pliegue son tres puntos: un valle y dos de cresta, para que el borde quede crespo.
    const points = Array.from({ length: folds * 3 }, (_, i) => {
      const angle = ((i + between(random, -0.2, 0.2)) / (folds * 3)) * Math.PI * 2;
      const crest = i % 3 !== 0;
      const radius = crest ? between(random, 1, 1.07) : between(random, 0.86, 0.92);
      const drop = Math.sin(angle) > 0.1 ? (crest ? between(random, 9, 18) : 0) : 0;
      return { x: Math.cos(angle) * rx * radius, y: cy + Math.sin(angle) * ry * radius + drop };
    });
    return smooth(points);
  };
  const random = seeded(5);
  const veins = times(12, (i) => {
    const angle = (i / 12) * Math.PI + 0.12;
    const from = between(random, 0.72, 0.8);
    const x = Math.cos(angle) * 168;
    const y = Math.sin(angle) * 40 - 6;
    return line(
      `M${round(x * from)} ${round(y * from)}L${round(x * 0.97)} ${round(y * 0.97 + 5)}`,
      "#DDF59A",
      3,
      'opacity=".85"',
    );
  });
  return (
    path(leaf(3, 172, 38, 4, 13), "#2C7A1C") +
    path(leaf(8, 170, 34, -5, 12), "#55AE28") +
    path(leaf(13, 150, 24, -11, 11), "#8FD63F") +
    veins
  );
}

function tomato(): string {
  const slice = (cx: number, cy: number) => {
    const pockets = times(7, (i) => {
      const angle = (i / 7) * Math.PI * 2 + 0.3;
      const x = round(cx + Math.cos(angle) * 52);
      const y = round(cy - 16 + Math.sin(angle) * 13);
      return (
        `<ellipse cx="${x}" cy="${y}" rx="15" ry="5.5" fill="#FFB36B"/>` +
        `<ellipse cx="${x - 4}" cy="${y}" rx="3" ry="1.7" fill="#FFF0C2"/>` +
        `<ellipse cx="${x + 5}" cy="${y + 1}" rx="3" ry="1.7" fill="#FFF0C2"/>`
      );
    });
    const rim = `M${cx - 94} ${cy - 16}a94 26 0 0 1 188 0v14a94 26 0 0 1 -188 0Z`;
    return (
      path(rim, "#B3150B") +
      line(`M${cx - 78} ${cy + 11}Q${cx - 30} ${cy + 23} ${cx + 14} ${cy + 22}`, "#FF7A5C", 4) +
      `<ellipse cx="${cx}" cy="${cy - 16}" rx="94" ry="26" fill="#E22C17"/>` +
      `<ellipse cx="${cx}" cy="${cy - 16}" rx="82" ry="21" fill="#FF5A3A"/>` +
      pockets
    );
  };
  return slice(62, -6) + slice(-60, 4);
}

function caramelizedOnion(): string {
  const random = seeded(19);
  const colors = ["#E9A13B", "#C8741F", "#F5C468", "#B45D16", "#DB8D2C"];
  const strands = Array.from({ length: 48 }, () => inside(random, 112, 26))
    .sort((a, b) => a.y - b.y)
    .map(({ x, y }, i) => {
      const width = between(random, 40, 88);
      const bend = between(random, -26, 26);
      const d = `M${round(x - width / 2)} ${round(y - 8)}q${round(width / 2)} ${round(bend)} ${round(width)} ${round(between(random, -7, 7))}`;
      return line(d, "#7A3508", 14) + line(d, colors[i % colors.length]!, 10);
    });
  return strands.join("");
}

function onionRing(): string {
  const random = seeded(61);
  const crumbs = times(46, () => {
    const angle = random() * Math.PI * 2;
    const radius = between(random, 0.86, 1.14);
    const x = round(Math.cos(angle) * 84 * radius);
    const y = round(Math.sin(angle) * 23 * radius - 12);
    const color = random() > 0.5 ? "#FFDD8F" : "#B65A10";
    return `<circle cx="${x}" cy="${y}" r="${round(between(random, 1.6, 3.8))}" fill="${color}"/>`;
  });
  const ring = (y: number, color: string, width: number) =>
    `<ellipse cy="${y}" rx="84" ry="23" fill="none" stroke="${color}" stroke-width="${width}"/>`;
  return ring(-3, "#9A430A", 32) + ring(-12, "#EFA32F", 30) + crumbs;
}

/* ---------- Salsas ---------- */

interface SauceColors {
  body: string;
  shade: string;
  light: string;
}

function sauce(seed: number, { body, shade, light }: SauceColors, bits: string): string {
  const random = seeded(seed);
  const rim = blob(random, { rx: 140, ry: 33, points: 22, wobble: 0.08 }).map(({ x, y }, i) => ({
    x,
    y: y > 12 && i % 2 === 0 ? y + between(random, 4, 20) : y,
  }));
  return (
    path(smooth(extrude(rim, 12)), shade) +
    path(smooth(lift(rim, 9)), body) +
    bits +
    line("M-108 -14C-88 -28 -48 -34 -8 -35", light, 6, 'opacity=".85"') +
    line("M34 13q20 1 38 -5", light, 5, 'opacity=".7"')
  );
}

function scatter(seed: number, count: number, draw: (point: Point, random: () => number) => string) {
  const random = seeded(seed);
  return times(count, () => {
    const { x, y } = inside(random, 118, 22);
    return draw({ x: round(x), y: round(y - 9) }, random);
  });
}

const pepperBits = scatter(71, 26, ({ x, y }, random) =>
  `<ellipse cx="${x}" cy="${y}" rx="${round(between(random, 4, 11))}" ry="3.4" fill="${random() > 0.5 ? "#FF6A3D" : "#A80F08"}" opacity=".75"/>`,
);

const berries = scatter(83, 11, ({ x, y }) =>
  `<g transform="translate(${x} ${y})"><circle r="10" fill="#3D0620"/><circle cx="-3" cy="-3.500" r="3" fill="#F48BB0"/></g>`,
);

const mushrooms = scatter(97, 11, ({ x, y }, random) =>
  `<g transform="translate(${x} ${y}) rotate(${round(between(random, -24, 24))})"><path d="M-14 0C-14 -13 14 -13 14 0C10 4 5 3 4 2V9H-4V2C-6 3 -11 4 -14 0Z" fill="#8C6242"/><path d="M-8 -3C-6 -8 5 -8 8 -4" fill="none" stroke="#C9A07A" stroke-width="2.500"/></g>`,
);

const herbs = scatter(103, 30, ({ x, y }, random) =>
  `<ellipse cx="${x}" cy="${y}" rx="4" ry="1.800" fill="#4B8A2A" transform="rotate(${round(between(random, -50, 50))} ${x} ${y})"/>`,
);

/* ---------- Catálogo ---------- */

export const INGREDIENTS: Readonly<Record<IngredientId, Ingredient>> = {
  [I.ONION_RING]: { label: "Aro de cebolla", thickness: 30, art: onionRing() },
  [I.CHEESE_BUN]: { label: "Pan queso", thickness: 116, art: cheeseBun() },
  [I.BRIOCHE_BUN]: { label: "Pan brillante", thickness: 116, art: briocheBun() },
  [I.CHEESE_BUN_BASE]: { label: "Pan queso", thickness: 48, art: bunBase(23, "#F3CE92", "#F9DFAE") },
  [I.BRIOCHE_BUN_BASE]: { label: "Pan tostado", thickness: 48, art: bunBase(37, "#D98B45", "#F6D7A0") },
  [I.PEPPER_JAM]: {
    label: "Salsa dulce de pimentón",
    thickness: 14,
    art: sauce(47, { body: "#E32613", shade: "#8F0C07", light: "#FFA182" }, pepperBits),
  },
  [I.BERRY_REDUCTION]: {
    label: "Reducción de frutos rojos",
    thickness: 14,
    art: sauce(53, { body: "#A80B3E", shade: "#560322", light: "#FF8FB1" }, berries),
  },
  [I.BBQ_CHICKEN]: {
    label: "Pollo en salsa BBQ",
    thickness: 34,
    art: shreds(59, ["#E4571B", "#C93F10", "#F27A32"], "#7C1F07", "#FFC08A", 72),
  },
  [I.PULLED_PORK]: {
    label: "Cerdo desmechado",
    thickness: 36,
    art: shreds(67, ["#B96A34", "#99491E", "#D58B4E"], "#54200B", "#FFD6A3", 78),
  },
  [I.PHILADELPHIA]: { label: "Queso Philadelphia", thickness: 36, art: philadelphiaBlock() },
  [I.BACON]: { label: "Tocineta", thickness: 14, art: bacon() },
  [I.MOZZARELLA]: {
    label: "Queso mozzarella",
    thickness: 8,
    art: meltedCheese("#FFF0C9", "#DDB878", "#FFFFFF"),
  },
  [I.CHEDDAR]: {
    label: "Queso cheddar",
    thickness: 8,
    art: meltedCheese("#FFB91F", "#D9790A", "#FFE58F"),
  },
  [I.PATTY]: { label: "Carne, 150 g", thickness: 32, art: patty() },
  [I.LETTUCE]: { label: "Lechuga", thickness: 13, art: lettuce() },
  [I.TOMATO]: { label: "Tomate", thickness: 18, art: tomato() },
  [I.CARAMELIZED_ONION]: { label: "Cebolla caramelizada", thickness: 14, art: caramelizedOnion() },
  [I.CREAM_CHEESE]: { label: "Queso crema", thickness: 24, art: creamCheese() },
  [I.MUSHROOM_SAUCE]: {
    label: "Salsa de champiñones",
    thickness: 12,
    art: sauce(101, { body: "#E7D5B8", shade: "#A98D69", light: "#FFFFFF" }, mushrooms),
  },
  [I.GARLIC_SAUCE]: {
    label: "Salsa de ajo",
    thickness: 12,
    art: sauce(107, { body: "#FBF2DA", shade: "#CDBB93", light: "#FFFFFF" }, herbs),
  },
  [I.HOUSE_SAUCE]: {
    label: "Salsa artesanal",
    thickness: 12,
    art: sauce(109, { body: "#E9F0C2", shade: "#A9B56F", light: "#FFFFFF" }, ""),
  },
};
