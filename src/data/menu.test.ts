import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { MENU, productsOf } from "./menu.ts";

describe("productsOf", () => {
  it("coincide con los precios de la carta", () => {
    const prices = MENU.flatMap(productsOf).map(({ name, price }) => `${name} ${price}`);
    assert.deepEqual(prices, [
      "Clásica sencilla 29000",
      "Clásica doble 33000",
      "Combo Clásica 35000",
      "Mixta sencilla 33000",
      "Combo Mixta 39000",
      "Philadelphia sencilla 32000",
      "Philadelphia doble 36000",
      "Combo Philadelphia 38000",
      "Pulled Pork sencilla 31000",
      "Combo Pulled Pork 37000",
    ]);
  });

  it("solo los combos aclaran qué incluyen", () => {
    const explained = MENU.flatMap(productsOf).filter(({ includes }) => includes !== undefined);
    assert.ok(explained.every(({ label }) => label === "Combo"));
    assert.equal(explained.length, MENU.length);
    assert.ok(explained.every(({ includes }) => includes === "con papas y bebida de 250 ml"));
  });

  it("no repite identificadores", () => {
    const ids = MENU.flatMap(productsOf).map(({ id }) => id);
    assert.equal(new Set(ids).size, ids.length);
  });
});
