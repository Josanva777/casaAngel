import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { addedEvent, EVENT, sentEvent, stepEvent } from "./measure.ts";
import { DELIVERY, EMPTY_ORDER, KIND, STEP, STEPS, type Order, type OrderProduct } from "./order.ts";

const burger: OrderProduct = { id: "mixta-doble", kind: KIND.BURGER, name: "Mixta doble", price: 40000 };
const drink: OrderProduct = { id: "agua", kind: KIND.DRINK, name: "Agua", price: 4000 };
const products = [burger, drink];

const order: Order = {
  quantities: { "mixta-doble": 2, agua: 1 },
  itemNotes: { "mixta-doble": "NOTA privada" },
  delivery: DELIVERY.URBAN,
  name: "NOMBRE privado",
  address: "DIRECCIÓN privada",
  payment: "PAGO privado",
  notes: "INDICACIÓN privada",
};

describe("lo que se mide", () => {
  it("ningún evento lleva lo que escribió el cliente", () => {
    const events = [...STEPS.map((step) => stepEvent(step, order, products)), sentEvent(order, products, 5000, 1)];
    assert.doesNotMatch(JSON.stringify(events), /privad/i);
  });

  it("al agregar, un producto con su precio", () => {
    assert.deepEqual(addedEvent(drink), {
      name: EVENT.ADDED,
      currency: "COP",
      value: 4000,
      items: [{ item_id: "agua", item_name: "Agua", item_category: "drink", price: 4000, quantity: 1 }],
    });
  });

  it("cada paso completo es un avance; la bebida no cuenta", () => {
    assert.deepEqual(
      STEPS.map((step) => stepEvent(step, order, products)?.name),
      [EVENT.BURGERS_DONE, undefined, EVENT.DELIVERY_DONE, EVENT.PAYMENT_DONE],
    );
  });

  it("un paso a medias no se mide", () => {
    for (const step of STEPS) assert.equal(stepEvent(step, EMPTY_ORDER, products), undefined);
    assert.equal(stepEvent(STEP.DELIVERY, { ...order, address: "" }, products), undefined);
  });

  it("al enviar, el valor va sin el domicilio, que se informa aparte", () => {
    const sent = sentEvent(order, products, 5000, 36);
    assert.deepEqual([sent.value, sent.shipping, sent.transaction_id], [84000, 5000, "10"]);
    assert.equal(sentEvent({ ...order, delivery: DELIVERY.PICKUP }, products, 5000, 36).shipping, 0);
  });
});
