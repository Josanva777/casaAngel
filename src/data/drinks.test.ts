import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { DRINKS, drinkProduct } from "./drinks.ts";
import { MENU, productsOf } from "./menu.ts";

describe("bebidas", () => {
  it("coinciden con los precios del negocio", () => {
    assert.deepEqual(
      DRINKS.map(drinkProduct).map(({ name, price }) => `${name} ${price}`),
      [
        "Gaseosa 250 ml 3000",
        "Gaseosa 400 ml 5000",
        "Coca-Cola 1,5 L 9000",
        "Fuze Tea 5000",
        "Agua de limón 600 ml 5000",
        "Agua de manzana 600 ml 5000",
        "Agua natural 4000",
      ],
    );
  });

  it("no comparten identificador con nada de la carta", () => {
    const ids = [...MENU.flatMap(productsOf), ...DRINKS.map(drinkProduct)].map(({ id }) => id);
    assert.equal(new Set(ids).size, ids.length);
  });
});
