import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  changeQuantity,
  countItems,
  DELIVERY,
  EMPTY_ORDER,
  formatPrice,
  isStepComplete,
  MAX_PER_ITEM,
  orderMessage,
  parseOrder,
  pendingStep,
  STEP,
  totalOf,
  whatsappUrl,
} from "./order.ts";

const products = [
  { id: "clasica", name: "Clásica", price: 18000 },
  { id: "mixta", name: "Mixta", price: 20000 },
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
  it("multiplica cada precio por su cantidad", () => {
    const order = changeQuantity(changeQuantity(EMPTY_ORDER, "clasica", 2), "mixta", 1);
    assert.equal(totalOf(order, products), 56000);
  });
});

describe("orderMessage", () => {
  const order = {
    ...changeQuantity(EMPTY_ORDER, "mixta", 2),
    name: " Ana ",
    address: "Cra 1 #2-3",
    payment: "Efectivo",
    notes: "sin cebolla",
  };

  it("queda vacío sin productos", () => {
    assert.equal(orderMessage(EMPTY_ORDER, products), "");
  });

  it("respeta el formato del negocio en un pedido a domicilio", () => {
    assert.equal(
      orderMessage(order, products),
      [
        "¡Hola! Quiero hacer un pedido.",
        "",
        "🍔 *Pedido:*",
        "2 x Mixta: $40.000",
        "*Total sin domicilio:* $40.000",
        "",
        "👤 *Nombre:* Ana",
        "📍 *Dirección de entrega:* Cra 1 #2-3",
        "💳 *Método de pago:* Efectivo",
        "📝 *Indicaciones:* sin cebolla",
      ].join("\n"),
    );
  });

  it("al recoger en el local no envía la dirección", () => {
    const message = orderMessage({ ...order, delivery: DELIVERY.PICKUP, notes: " " }, products);
    assert.match(message, /Recojo en el local/);
    assert.match(message, /\*Total:\* \$40\.000/);
    assert.doesNotMatch(message, /Cra 1|Indicaciones/);
  });
});

describe("orderMessage con combos", () => {
  it("dice qué incluye cada combo", () => {
    const combos = [{ id: "combo", name: "Combo Clásica", price: 35000, includes: "con papas y bebida de 250 ml" }];
    assert.match(
      orderMessage(changeQuantity(EMPTY_ORDER, "combo", 1), combos),
      /^1 x Combo Clásica, con papas y bebida de 250 ml: \$35\.000$/m,
    );
  });
});

describe("pendingStep", () => {
  const withBurger = changeQuantity(EMPTY_ORDER, "mixta", 1);

  it("avanza en orden hasta que el pedido está completo", () => {
    assert.equal(pendingStep(EMPTY_ORDER), STEP.BURGERS);
    assert.equal(pendingStep(withBurger), STEP.DELIVERY);
    const delivered = { ...withBurger, name: "Ana", address: "Cra 1 #2-3" };
    assert.equal(pendingStep(delivered), STEP.PAYMENT);
    assert.equal(pendingStep({ ...delivered, payment: "Efectivo" }), undefined);
  });

  it("para recoger no pide la dirección, a domicilio sí", () => {
    const named = { ...withBurger, name: "Ana", address: "  " };
    assert.equal(isStepComplete(named, STEP.DELIVERY), false);
    assert.equal(isStepComplete({ ...named, delivery: DELIVERY.PICKUP }, STEP.DELIVERY), true);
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
