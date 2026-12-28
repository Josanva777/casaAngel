/** Monograma CA en llamas, vectorizado a partir del logo original. */
export const MONOGRAM_VIEWBOX = "-6 -2 102 146";

export const MONOGRAM = [
  "M8 142V44C2 30 14 24 12 12C20 18 22 24 24 27C26 14 36 11 36 0C46 8 44 18 50 23C54 16 56 11 54 4C66 12 64 24 68 29C72 24 74 18 73 12C84 22 84 34 82 46V142H70V105H47L32 129H64V142Z",
  "M21 57H60L21 121Z",
  "M70 73V92H57.500Z",
].join("");

export const MONOGRAM_LICKS =
  "M10 62C-2 65 -1 74 3 77C-6 79 -3 88 10 92ZM10 102C-3 105 -2 115 3 118C-4 121 0 131 10 134ZM80 62C92 65 91 74 87 77C96 79 93 88 80 92ZM80 102C93 105 92 115 87 118C94 121 90 131 80 134Z";

export const monogramSvg = (color: string) =>
  `<path d="${MONOGRAM_LICKS}" fill="${color}"/><path d="${MONOGRAM}" fill="${color}" fill-rule="evenodd"/>`;
