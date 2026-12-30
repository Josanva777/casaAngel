import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { changeQuantity, DELIVERY, EMPTY_ORDER, KIND, noteItem, type Order } from "./order.ts";
import { parseSaved, serialize, STATE, stateOf, withItemsOf, withoutItems } from "./saved-order.ts";

const products = [
  { id: "clasica", kind: KIND.BURGER, name: "Clásica", price: 18000 },
  { id: "mixta", kind: KIND.BURGER, name: "Mixta", price: 20000 },
];

const MINUTE = 60_000;
const NOW = Date.UTC(2027, 0, 3, 23);

const order: Order = {
  ...noteItem(changeQuantity(EMPTY_ORDER, "clasica", 2), "clasica", "sin cebolla"),
  delivery: DELIVERY.RURAL,
  name: "Ana",
  address: "Cra 1 #2-3",
  payment: "Efectivo",
  notes: "Timbre dañado",
};

describe("stateOf", () => {
  const after = (minutes: number, sent = false) => stateOf({ order, changedAt: NOW - minutes * MINUTE, sent }, NOW);

  it("deja quieto un pedido reciente", () => {
    assert.equal(after(0), STATE.CURRENT);
    assert.equal(after(59), STATE.CURRENT);
  });

  it("de la tarde a la noche lo aparta, y al día siguiente lo olvida", () => {
    assert.equal(after(60), STATE.PAUSED);
    assert.equal(after(6 * 60), STATE.PAUSED);
    assert.equal(after(12 * 60), STATE.EXPIRED);
  });

  it("un pedido enviado deja de estar puesto enseguida", () => {
    assert.equal(after(0, true), STATE.SENT);
    assert.equal(after(12 * 60, true), STATE.EXPIRED);
  });

  it("da por vencida una fecha ilegible o del futuro", () => {
    assert.equal(stateOf({ order, changedAt: Number.NaN, sent: false }, NOW), STATE.EXPIRED);
    assert.equal(after(-5), STATE.EXPIRED);
  });
});

describe("apartar y recuperar", () => {
  it("quita lo pedido y conserva los datos de entrega", () => {
    assert.deepEqual(withoutItems(order), { ...order, quantities: {}, itemNotes: {}, notes: "" });
  });

  it("al recuperarlo respeta los datos escritos mientras tanto", () => {
    const moved = { ...withoutItems(order), address: "Cra 9 #9-9" };
    assert.deepEqual(withItemsOf(moved, order), { ...order, address: "Cra 9 #9-9" });
  });
});

describe("parseSaved", () => {
  it("lee lo mismo que se guardó", () => {
    const saved = { order, changedAt: NOW, sent: true };
    assert.deepEqual(parseSaved(serialize(saved), products), saved);
  });

  it("vuelve al pedido vacío, y vencido, con datos corruptos", () => {
    for (const raw of [null, "{", "null", "[]", "3"]) {
      const saved = parseSaved(raw, products);
      assert.deepEqual(saved.order, EMPTY_ORDER);
      assert.equal(stateOf(saved, NOW), STATE.EXPIRED);
    }
  });

  it("descarta productos desconocidos y datos inválidos", () => {
    const raw = JSON.stringify({
      quantities: { clasica: 3, mixta: "2", vieja: 4 },
      itemNotes: { clasica: 5, vieja: "sin sal" },
      delivery: "teletransporte",
      name: 7,
    });
    assert.deepEqual(parseSaved(raw, products).order, { ...EMPTY_ORDER, quantities: { clasica: 3 } });
  });

  it("de un pedido guardado por la versión anterior, sin fecha, solo quedan los datos", () => {
    const saved = parseSaved(JSON.stringify({ quantities: { clasica: 1 }, name: "Ana" }), products);
    assert.equal(stateOf(saved, NOW), STATE.EXPIRED);
    assert.equal(saved.order.name, "Ana");
  });
});
