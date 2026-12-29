import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { nextPace, PACE, startingPace } from "./pace.ts";

const frames = (ms: number) => Array.from({ length: 20 }, () => ms);

describe("startingPace", () => {
  it("empieza liviano en equipos con poca memoria o pocos núcleos", () => {
    assert.equal(startingPace({ cores: 8, memory: 2 }), PACE.LIGHT);
    assert.equal(startingPace({ cores: 2, memory: 8 }), PACE.LIGHT);
  });

  it("si el navegador no informa nada, empieza completo", () => {
    assert.equal(startingPace({}), PACE.FULL);
  });
});

describe("nextPace", () => {
  it("baja de a un escalón y se queda en el último", () => {
    assert.equal(nextPace(PACE.FULL, frames(60)), PACE.LIGHT);
    assert.equal(nextPace(PACE.LIGHT, frames(60)), PACE.CALM);
    assert.equal(nextPace(PACE.CALM, frames(60)), PACE.CALM);
  });

  it("los 30 cuadros del ahorro de batería no cuentan como lentitud", () => {
    assert.equal(nextPace(PACE.FULL, frames(33.4)), PACE.FULL);
  });

  it("un tirón suelto no cambia nada", () => {
    assert.equal(nextPace(PACE.FULL, [...frames(16), 900, 700]), PACE.FULL);
  });
});
