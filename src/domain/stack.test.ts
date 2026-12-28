import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { INGREDIENT } from "./burger.ts";
import { closingOffsets, stackLayers } from "./stack.ts";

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

describe("closingOffsets", () => {
  const slabs = [
    { y: 0, height: 20, thickness: 0 },
    { y: 50, height: 10, thickness: 6 },
    { y: 100, height: 20, thickness: 15 },
  ];

  it("apoya cada capa fotografiada sobre la de abajo", () => {
    const bottoms = closingOffsets(slabs).map((offset, i) => slabs[i]!.y + slabs[i]!.height + offset);
    assert.equal(bottoms[2]! - bottoms[1]!, 15);
    assert.equal(bottoms[1]! - bottoms[0]!, 6);
  });

  it("cierra hacia el centro: los extremos recorren lo mismo", () => {
    const [top, , bottom] = closingOffsets(slabs);
    assert.equal(top, -bottom!);
  });

  it("sin capas no hay nada que mover", () => {
    assert.deepEqual(closingOffsets([]), []);
  });
});
