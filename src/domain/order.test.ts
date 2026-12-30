import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  changeQuantity,
  countItems,
  DELIVERY,
  EMPTY_ORDER,
  formatPrice,
  isStepComplete,
  KIND,
  MAX_PER_ITEM,
  noteItem,
  orderMessage,
  pendingStep,
  STEP,
  subtotalOf,
  totalOf,
  whatsappUrl,
  type Delivery,
} from "./order.ts";

const products = [
  { id: "clasica", kind: KIND.BURGER, name: "Clásica", price: 18000 },
  { id: "mixta", kind: KIND.BURGER, name: "Mixta", price: 20000 },
  { id: "agua", kind: KIND.DRINK, name: "Agua natural", price: 4000 },
];

const URBAN_FEE = 5000;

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

describe("totales", () => {
  const order = changeQuantity(changeQuantity(EMPTY_ORDER, "clasica", 2), "mixta", 1);

  it("multiplica cada precio por su cantidad", () => {
    assert.equal(subtotalOf(order, products), 56000);
  });

  it("suma el domicilio solo en la zona urbana, y siempre dice qué incluye", () => {
    const total = (delivery: Delivery) => totalOf({ ...order, delivery }, products, URBAN_FEE);
    assert.deepEqual(total(DELIVERY.URBAN), { label: "Total con domicilio", amount: 61000 });
    assert.deepEqual(total(DELIVERY.RURAL), { label: "Total sin domicilio", amount: 56000 });
    assert.deepEqual(total(DELIVERY.PICKUP), { label: "Total", amount: 56000 });
  });

  it("no cobra domicilio por un pedido vacío", () => {
    assert.deepEqual(totalOf(EMPTY_ORDER, products, URBAN_FEE), { label: "Total", amount: 0 });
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
    assert.equal(orderMessage(EMPTY_ORDER, products, URBAN_FEE), "");
  });

  it("respeta el formato del negocio en un pedido a domicilio", () => {
    assert.equal(
      orderMessage(order, products, URBAN_FEE),
      [
        "¡Hola! Quiero hacer un pedido.",
        "",
        "🍔 *Pedido:*",
        "2 x Mixta: $40.000",
        "Domicilio en zona urbana: $5.000",
        "*Total con domicilio:* $45.000",
        "",
        "👤 *Nombre:* Ana",
        "📍 *Dirección de entrega:* Cra 1 #2-3",
        "💳 *Método de pago:* Efectivo",
        "📝 *Indicaciones:* sin cebolla",
      ].join("\n"),
    );
  });

  it("suma las bebidas después de las hamburguesas", () => {
    const message = orderMessage(changeQuantity(order, "agua", 3), products, URBAN_FEE);
    assert.match(message, /^2 x Mixta: \$40\.000\n3 x Agua natural: \$12\.000$/m);
    assert.match(message, /\*Total con domicilio:\* \$57\.000/);
  });

  it("a una vereda no promete un costo de domicilio", () => {
    const message = orderMessage({ ...order, delivery: DELIVERY.RURAL }, products, URBAN_FEE);
    assert.match(message, /^Domicilio a vereda: lo define el domiciliario\n\*Total sin domicilio:\* \$40\.000$/m);
    assert.match(message, /Cra 1 #2-3/);
  });

  it("al recoger en el local no envía la dirección ni cobra domicilio", () => {
    const message = orderMessage({ ...order, delivery: DELIVERY.PICKUP, notes: " " }, products, URBAN_FEE);
    assert.match(message, /Recojo en el local/);
    assert.match(message, /\*Total:\* \$40\.000/);
    assert.doesNotMatch(message, /Cra 1|Indicaciones|[Dd]omicilio/);
  });
});

describe("orderMessage con notas", () => {
  const order = changeQuantity(changeQuantity(EMPTY_ORDER, "clasica", 1), "mixta", 2);

  it("pone la nota debajo de su hamburguesa, en una sola línea", () => {
    const message = orderMessage(noteItem(order, "clasica", " sin cebolla,\n con más queso "), products, URBAN_FEE);
    assert.match(message, /^1 x Clásica: \$18\.000\n\*Nota:\* sin cebolla, con más queso\n2 x Mixta: \$40\.000$/m);
  });

  it("no envía notas en blanco ni de productos que ya no están en el pedido", () => {
    const noted = noteItem(noteItem(order, "clasica", "  "), "mixta", "sin tomate");
    assert.doesNotMatch(orderMessage(changeQuantity(noted, "mixta", -2), products, URBAN_FEE), /Nota/);
  });
});

describe("orderMessage con combos", () => {
  it("dice qué incluye cada combo", () => {
    const combos = [{ id: "combo", kind: KIND.BURGER, name: "Combo Clásica", price: 35000, includes: "con papas y bebida de 250 ml" }];
    assert.match(
      orderMessage(changeQuantity(EMPTY_ORDER, "combo", 1), combos, URBAN_FEE),
      /^1 x Combo Clásica, con papas y bebida de 250 ml: \$35\.000$/m,
    );
  });
});

describe("pendingStep", () => {
  const withBurger = changeQuantity(EMPTY_ORDER, "mixta", 1);

  it("avanza en orden hasta que el pedido está completo", () => {
    assert.equal(pendingStep(EMPTY_ORDER, products), STEP.BURGERS);
    assert.equal(pendingStep(withBurger, products), STEP.DELIVERY);
    const delivered = { ...withBurger, name: "Ana", address: "Cra 1 #2-3" };
    assert.equal(pendingStep(delivered, products), STEP.PAYMENT);
    assert.equal(pendingStep({ ...delivered, payment: "Efectivo" }, products), undefined);
  });

  it("la bebida es opcional y sola no alcanza para un pedido", () => {
    assert.equal(isStepComplete(withBurger, STEP.DRINKS, products), true);
    assert.equal(pendingStep(changeQuantity(EMPTY_ORDER, "agua", 1), products), STEP.BURGERS);
  });

  it("para recoger no pide la dirección, a domicilio sí", () => {
    const named = { ...withBurger, name: "Ana", address: "  " };
    assert.equal(isStepComplete(named, STEP.DELIVERY, products), false);
    assert.equal(isStepComplete({ ...named, delivery: DELIVERY.RURAL }, STEP.DELIVERY, products), false);
    assert.equal(isStepComplete({ ...named, delivery: DELIVERY.PICKUP }, STEP.DELIVERY, products), true);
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
