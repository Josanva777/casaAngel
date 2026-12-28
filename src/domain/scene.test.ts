import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { openingOf } from "./scene.ts";

const scene = { height: 1600, pinnedHeight: 800, pinnedTop: 68 };
const at = (scrolled: number) => openingOf({ ...scene, top: scene.pinnedTop - scrolled });

describe("openingOf", () => {
  it("llega entera y sigue entera al fijarse en pantalla", () => {
    assert.equal(at(-500), 0);
    assert.equal(at(0), 0);
    assert.equal(at(100), 0);
  });

  it("se abre de a poco, sin volver atrás", () => {
    const steps = [150, 250, 350, 450, 550].map(at);
    assert.ok(steps.every((step, index) => index === 0 || step > steps[index - 1]!));
    assert.ok(steps[0]! > 0 && steps.at(-1)! < 1);
  });

  it("queda abierta antes de soltarse, para leer los ingredientes", () => {
    assert.equal(at(650), 1);
    assert.equal(at(800), 1);
    assert.equal(at(2000), 1);
  });

  it("sin recorrido, se muestra abierta", () => {
    assert.equal(openingOf({ ...scene, height: 800, top: 0 }), 1);
  });
});
