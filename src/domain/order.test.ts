import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  changeQuantity,
  countItems,
  DELIVERY,
  EMPTY_ORDER,
  formatPrice,
  MAX_PER_ITEM,
  orderMessage,
  parseOrder,
  totalOf,
  whatsappUrl,
} from "./order.ts";

const products = [
  { id: "clasica", name: "Clásica", price: 18000 },
  { id: "mixta", name: "Mixta" },
];

describe("changeQuantity", () => {
  it("suma sin mutar el pedido original", () => {
    const order = changeQuantity(EMPTY_ORDER, "clasica", 2);
    assert.equal(order.quantities["clasica"], 2);
    assert.deepEqual(EMPTY_ORDER.quantities, {});
  });

  it("quita el producto al llegar a cero y nunca baja de ahí", () => {
    const order = changeQuantity(changeQuantity(EMPTY_ORDER, "clasica", 1), "clasica", -5);
    assert.deepEqual(order.quantities, {});
  });

  it("respeta el máximo por producto", () => {
    assert.equal(countItems(changeQuantity(EMPTY_ORDER, "clasica", 999)), MAX_PER_ITEM);
  });
});

describe("totalOf", () => {
  it("suma cuando todos los precios se conocen", () => {
    assert.equal(totalOf(changeQuantity(EMPTY_ORDER, "clasica", 2), products), 36000);
  });

  it("no inventa un total si falta un precio", () => {
    assert.equal(totalOf(changeQuantity(EMPTY_ORDER, "mixta", 1), products), null);
  });
});

describe("orderMessage", () => {
  it("queda vacío sin productos", () => {
    assert.equal(orderMessage(EMPTY_ORDER, products), "");
  });

  it("arma el pedido a domicilio y pide el total si falta un precio", () => {
    const order = {
      ...changeQuantity(EMPTY_ORDER, "mixta", 2),
      name: " Ana ",
      address: "Cra 1 #2-3",
      notes: "sin cebolla",
    };
    assert.equal(
      orderMessage(order, products),
      "¡Hola! Soy Ana y quiero pedir:\n\n2 x Mixta\n\nA domicilio: Cra 1 #2-3\nNota: sin cebolla\n¿Me confirman el total?",
    );
  });

  it("ignora la dirección cuando se recoge en el local", () => {
    const order = {
      ...changeQuantity(EMPTY_ORDER, "clasica", 1),
      delivery: DELIVERY.PICKUP,
      address: "Cra 1 #2-3",
    };
    const message = orderMessage(order, products);
    assert.match(message, /Paso a recogerlo/);
    assert.doesNotMatch(message, /Cra 1/);
    assert.match(message, /Total: \$18\.000/);
  });
});

describe("formatPrice y whatsappUrl", () => {
  it("usa puntos de miles", () => {
    assert.equal(formatPrice(900), "$900");
    assert.equal(formatPrice(1234567), "$1.234.567");
  });

  it("codifica el mensaje", () => {
    assert.equal(whatsappUrl("57", "a & b\nñ"), "https://wa.me/57?text=a%20%26%20b%0A%C3%B1");
    assert.equal(whatsappUrl("57", ""), "https://wa.me/57");
  });
});

describe("parseOrder", () => {
  it("vuelve al pedido vacío con datos corruptos", () => {
    for (const raw of [null, "{", "null", "[]", "3"]) {
      assert.deepEqual(parseOrder(raw, products), EMPTY_ORDER);
    }
  });

  it("descarta productos desconocidos y cantidades inválidas", () => {
    const raw = JSON.stringify({
      quantities: { clasica: 3, mixta: "2", vieja: 4 },
      delivery: "teletransporte",
      name: 7,
    });
    assert.deepEqual(parseOrder(raw, products), { ...EMPTY_ORDER, quantities: { clasica: 3 } });
  });
});
