import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { INGREDIENT } from "./burger.ts";
import { stackLayers } from "./stack.ts";

const { CHEESE_BUN, PATTY, CHEESE_BUN_BASE } = INGREDIENT;
const stack = stackLayers([CHEESE_BUN, PATTY, CHEESE_BUN_BASE], {
  thicknessOf: () => 10,
  gap: 20,
  padding: 5,
});

describe("stackLayers", () => {
  it("devuelve las capas en orden de pintado, de abajo hacia arriba", () => {
    assert.deepEqual(stack.layers.map(({ id }) => id), [CHEESE_BUN_BASE, PATTY, CHEESE_BUN]);
  });

  it("armada, cada capa apoya justo sobre la anterior", () => {
    const [base, patty, bun] = stack.layers.map(({ closed }) => closed);
    assert.equal(base! - patty!, 10);
    assert.equal(patty! - bun!, 10);
  });

  it("desarmada, suma el espacio entre capas y entra en el alto", () => {
    assert.equal(stack.height, 80);
    assert.deepEqual(stack.layers.map(({ open }) => open), [75, 45, 15]);
  });

  it("la capa del medio no se mueve al abrir", () => {
    assert.equal(stack.layers[1]!.open, stack.layers[1]!.closed);
  });
});
