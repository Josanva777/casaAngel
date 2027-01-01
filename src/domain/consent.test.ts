import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ASK_AGAIN_AFTER, CHOICE, cookieDomains, parseDecision, serializeDecision } from "./consent.ts";

const NOW = Date.UTC(2027, 0, 3);
const POLICY = "2026-12-29";
const saved = (choice: string, decidedAt = NOW) => JSON.stringify({ choice, decidedAt, policy: POLICY });

describe("decisión sobre las cookies", () => {
  it("recuerda tanto el sí como el no", () => {
    for (const choice of Object.values(CHOICE)) {
      const raw = serializeDecision({ choice, decidedAt: NOW, policy: POLICY });
      assert.equal(parseDecision(raw, POLICY, NOW), choice);
    }
  });

  it("sin una decisión clara no hay permiso", () => {
    for (const raw of [null, "", "{", "[]", "null", saved("sí"), saved(CHOICE.ACCEPTED, NaN)]) {
      assert.equal(parseDecision(raw, POLICY, NOW), undefined);
    }
  });

  it("vuelve a preguntar al año, o si la fecha es del futuro", () => {
    assert.equal(parseDecision(saved(CHOICE.ACCEPTED, NOW - ASK_AGAIN_AFTER + 1), POLICY, NOW), CHOICE.ACCEPTED);
    assert.equal(parseDecision(saved(CHOICE.ACCEPTED, NOW - ASK_AGAIN_AFTER), POLICY, NOW), undefined);
    assert.equal(parseDecision(saved(CHOICE.ACCEPTED, NOW + 1), POLICY, NOW), undefined);
  });

  it("vuelve a preguntar si cambió la política", () => {
    assert.equal(parseDecision(saved(CHOICE.ACCEPTED), "2027-06-01", NOW), undefined);
  });
});

describe("cookieDomains", () => {
  it("va del dominio del sitio al más general", () => {
    assert.deepEqual(cookieDomains("casaangel.vercel.app"), ["casaangel.vercel.app", "vercel.app", "app"]);
    assert.deepEqual(cookieDomains("localhost"), ["localhost"]);
  });
});
