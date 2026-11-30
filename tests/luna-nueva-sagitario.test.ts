/**
 * Guía de la Luna nueva en Sagitario (9/12/2026): los grados de los textos coinciden con el motor, la guía se
 * construye bien para los doce ascendentes y Alshain recibe el evento correcto.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { assistantSystemPrompt } from "@/lib/ai/prompts";
import { angleDiff, computeChart, houseOf } from "@/lib/engine";
import { EVENTOS_ALSHAIN, eventoActivo, eventoPorOrigen } from "@/lib/eventos-alshain";
import { EVENTO_LUNA_SAGITARIO, LUNA_NUEVA_LONGITUD, LUNA_SAGITARIO_PREGUNTA } from "@/lib/luna-nueva-sagitario";
import { lunaEventFactsText } from "@/lib/luna-nueva-sagitario-evento";
import { buildLunaGuide, casaSignosEnteros, cuspideCercana } from "@/lib/luna-nueva-sagitario-guia";
import { POSICIONES } from "@/lib/luna-nueva-sagitario-textos";
import { EVENTO_VENUS, VENUS_PREGUNTA } from "@/lib/venus-retrogrado";

const MIN = 1 / 60;
const cerca = (a: number, b: number, tol = 1.5 * MIN) => Math.abs(angleDiff(a, b)) <= tol;

test("los grados de la guía coinciden con el motor en el instante de la Luna nueva", () => {
  const cielo = computeChart({ year: 2026, month: 12, day: 9, hour: 0, minute: 52, timeZone: "UTC", latitude: 40.4168, longitude: -3.7038, houseSystem: "placidus" });
  const lon = (id: string) => cielo.bodies.find((b) => b.id === id)!.longitude;
  // efemerides.py redondea al minuto: se admite minuto y medio.
  assert.ok(cerca(lon("sun"), LUNA_NUEVA_LONGITUD), `Sol ${lon("sun")}`);
  assert.ok(cerca(lon("moon"), LUNA_NUEVA_LONGITUD, 3 * MIN), `Luna ${lon("moon")}`);
  assert.ok(cerca(lon("mercury"), POSICIONES.mercurio), `Mercurio ${lon("mercury")}`);
  assert.ok(cerca(lon("venus"), POSICIONES.venusLunaNueva), `Venus ${lon("venus")}`);
  assert.ok(cerca(lon("mars"), POSICIONES.marte), `Marte ${lon("mars")}`);
  assert.ok(cerca(lon("jupiter"), POSICIONES.jupiter), `Júpiter ${lon("jupiter")}`);
  assert.ok(cerca(lon("saturn"), POSICIONES.saturno), `Saturno ${lon("saturn")}`);
  assert.ok(cerca(lon("uranus"), POSICIONES.urano), `Urano ${lon("uranus")}`);
  assert.ok(cerca(lon("neptune"), POSICIONES.neptuno), `Neptuno ${lon("neptune")}`);
  assert.ok(cerca(lon("pluto"), POSICIONES.pluton), `Plutón ${lon("pluto")}`);
});

test("casa por signos enteros igual que la tabla de respuestas de Instagram", () => {
  // Aries IX, Tauro VIII, Géminis VII … Sagitario I … Piscis X
  assert.deepEqual(
    Array.from({ length: 12 }, (_, asc) => casaSignosEnteros(asc)),
    [9, 8, 7, 6, 5, 4, 3, 2, 1, 12, 11, 10],
  );
});

test("la guía se construye para los doce ascendentes, sin huecos en el texto", () => {
  const vistos = new Set<number>();
  // Un día en Madrid, cada 20 minutos: el ascendente recorre los doce signos.
  for (let m = 0; m < 24 * 60; m += 20) {
    const chart = computeChart({ year: 1990, month: 3, day: 7, hour: Math.floor(m / 60), minute: m % 60, timeZone: "Europe/Madrid", latitude: 40.4168, longitude: -3.7038, houseSystem: "placidus" });
    const guide = buildLunaGuide(chart, "Prueba");
    vistos.add(guide.ascendente);
    assert.equal(guide.casa, houseOf(LUNA_NUEVA_LONGITUD, chart.houses!.cusps));
    assert.equal(guide.aproximada, false);
    assert.ok(guide.secciones.length >= 9, `secciones: ${guide.secciones.length}`);
    const todo = [...guide.secciones.flatMap((s) => [s.titulo, s.texto]), guide.cta.texto].join("\n");
    assert.doesNotMatch(todo, /undefined|NaN|null|\[object/);
    assert.match(todo, new RegExp(`Tu ascendente es `));
  }
  assert.equal(vistos.size, 12);
});

test("aviso de cúspide cercana", () => {
  // Casas iguales de 30° que empiezan en 0° de Aries: la casa IX va de 240° a 270°.
  const cusps = Array.from({ length: 12 }, (_, i) => i * 30);
  assert.equal(cuspideCercana(256.95, cusps), null);
  assert.deepEqual(cuspideCercana(241, cusps), { vecina: 8, distancia: 1 });
  assert.deepEqual(cuspideCercana(269, cusps), { vecina: 10, distancia: 1 });
  assert.equal(cuspideCercana(0.5, cusps)?.vecina, 12);
  assert.equal(cuspideCercana(359.5, cusps)?.vecina, 1);
});

test("Alshain: guía de origen, evento activo y prompt", () => {
  assert.equal(eventoPorOrigen("luna-sagitario")?.evento, EVENTO_LUNA_SAGITARIO);
  assert.equal(eventoPorOrigen("venus")?.evento, EVENTO_VENUS);
  assert.equal(eventoPorOrigen("otra"), undefined);
  assert.equal(new Set(EVENTOS_ALSHAIN.map((e) => e.origen)).size, EVENTOS_ALSHAIN.length);

  assert.equal(eventoActivo(EVENTO_LUNA_SAGITARIO, [])?.evento, EVENTO_LUNA_SAGITARIO);
  assert.equal(eventoActivo(undefined, [{ role: "user", content: VENUS_PREGUNTA }])?.evento, EVENTO_VENUS);
  // Si la conversación tiene las dos preguntas, vale la última.
  const historial = [
    { role: "user", content: VENUS_PREGUNTA },
    { role: "assistant", content: "…" },
    { role: "user", content: LUNA_SAGITARIO_PREGUNTA },
  ];
  assert.equal(eventoActivo(undefined, historial)?.evento, EVENTO_LUNA_SAGITARIO);
  assert.equal(eventoActivo(undefined, [{ role: "assistant", content: LUNA_SAGITARIO_PREGUNTA }]), undefined);

  const chart = computeChart({ year: 1990, month: 3, day: 7, hour: 9, minute: 30, timeZone: "Europe/Madrid", latitude: 40.4168, longitude: -3.7038, houseSystem: "placidus" });
  const datos = lunaEventFactsText(chart);
  assert.match(datos, /La Luna nueva \(16°57′ de Sagitario\) cae en su casa [IVX]+\./);
  assert.doesNotMatch(datos, /undefined|NaN/);
  const prompt = assistantSystemPrompt("DATOS", null, "", { nombre: "Luna nueva en Sagitario", datos, enfoque: "ENFOQUE." });
  assert.match(prompt, /solo puedes interpretar el evento «Luna nueva en Sagitario»/);
  assert.match(prompt, /ENFOQUE\. Para la pregunta sobre este evento/);
  assert.ok(prompt.includes(datos));
  assert.doesNotMatch(assistantSystemPrompt("DATOS", null, ""), /EVENTO DEL CIELO/);
});
