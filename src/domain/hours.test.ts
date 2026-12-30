import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BUSINESS } from "../data/business.ts";
import { formatHour, formatShift, openingStatus, type Shift } from "./hours.ts";

/* El 3 de enero de 2027 es domingo. Se escribe la hora de Girardota. */
const at = (day: number, time: string) => new Date(`2027-01-0${3 + day}T${time}:00-05:00`);
const status = (day: number, time: string) => {
  const { isOpen, text } = openingStatus(at(day, time), BUSINESS.schedule);
  return `${isOpen ? "sí" : "no"}: ${text.replaceAll("\u00a0", " ")}`;
};

describe("horario del negocio", () => {
  it("abre todos los días menos el martes, con un solo horario por día", () => {
    const days = BUSINESS.schedule.flatMap((shift): readonly number[] => shift.days);
    assert.deepEqual([...days].sort(), [0, 1, 3, 4, 5, 6]);
  });

  it("se escribe como lo dice el negocio", () => {
    assert.deepEqual(
      BUSINESS.schedule.map((shift) => formatShift(shift).replaceAll("\u00a0", " ")),
      ["Domingo, lunes, miércoles y jueves, de 5 a 10 p. m.", "Viernes y sábado, de 5 a 11 p. m."],
    );
  });
});

describe("openingStatus", () => {
  it("abre en punto y cierra en punto", () => {
    assert.equal(status(3, "16:59"), "no: Abrimos hoy a las 5 p. m.");
    assert.equal(status(3, "17:00"), "sí: Abierto ahora, hasta las 10 p. m.");
    assert.equal(status(3, "21:59"), "sí: Abierto ahora, hasta las 10 p. m.");
    assert.equal(status(3, "22:00"), "no: Abrimos mañana a las 5 p. m.");
  });

  it("el martes avisa que no hay servicio, a cualquier hora", () => {
    for (const time of ["00:10", "12:00", "18:00", "23:59"]) {
      assert.equal(status(2, time), "no: Hoy no hay servicio. Volvemos mañana a las 5 p. m.");
    }
    assert.equal(status(1, "22:00"), "no: Abrimos el miércoles a las 5 p. m.");
  });

  it("viernes y sábado cierra una hora más tarde; el domingo, no", () => {
    assert.equal(status(5, "22:30"), "sí: Abierto ahora, hasta las 11 p. m.");
    assert.equal(status(6, "22:30"), "sí: Abierto ahora, hasta las 11 p. m.");
    assert.equal(status(6, "23:00"), "no: Abrimos mañana a las 5 p. m.");
    assert.equal(status(0, "22:30"), "no: Abrimos mañana a las 5 p. m.");
  });

  it("después de la medianoche ya habla del día nuevo", () => {
    assert.equal(status(6, "00:10"), "no: Abrimos hoy a las 5 p. m.");
  });

  it("si un día no abre, nombra el siguiente que sí", () => {
    const weekend: Shift[] = [{ label: "Sábado", days: [6], opens: 11, closes: 15 }];
    assert.equal(openingStatus(at(1, "12:00"), weekend).text, `Hoy no hay servicio. Volvemos el sábado a las ${formatHour(11)}`);
    assert.equal(openingStatus(at(6, "15:00"), weekend).text, `Abrimos el sábado a las ${formatHour(11)}`);
    assert.equal(formatShift(weekend[0]!), `Sábado, de\u00a0${formatHour(11)}\u00a0a\u00a0${formatHour(15)}`);
  });
});
