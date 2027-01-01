import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { claimMessage, claimNumber } from "./claim.ts";

describe("reclamos", () => {
  it("el radicado usa la hora de Colombia aunque en UTC ya sea otro día", () => {
    assert.equal(claimNumber(new Date("2026-12-30T02:05:09Z")), "CA-20261229-210509");
  });

  it("el mensaje lleva radicado, fecha y hora", () => {
    const message = claimMessage(new Date("2026-12-29T18:05:09-05:00"));
    assert.match(message, /\*Radicado:\* CA-20261229-180509/);
    assert.match(message, /\*Fecha:\* 29\/12\/2026, 6:05 p\. m\./);
  });
});
