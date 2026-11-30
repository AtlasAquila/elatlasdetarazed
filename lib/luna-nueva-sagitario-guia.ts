/**
 * Guía personal de la campaña «Luna nueva en Sagitario» (9 de diciembre de 2026): se construye con la carta natal
 * de quien la pide (casas Placidus) y se muestra en pantalla y por correo. Los textos están en
 * lib/luna-nueva-sagitario-textos.ts. Es determinista: no usa la IA.
 */

import { angleDiff, houseOf } from "@/lib/engine";
import { SIGN_NAMES } from "@/lib/engine/labels";
import type { BodyId, Chart } from "@/lib/engine/types";
import { guiaEmail } from "@/lib/guia-email";
import { LUNA_NUEVA_LONGITUD } from "@/lib/luna-nueva-sagitario";
import {
  ASCENDENTES,
  ASPECTO_MATIZ,
  ASPECTOS,
  CALENDARIO,
  CASAS,
  FASES,
  GRADO_LUNA_NUEVA,
  INTRO_CIELO,
  JUPITER_ABRIL,
  JUPITER_INTRO,
  JUPITER_NATAL_RETROGRADO,
  JUPITER_SIGNOS,
  OTROS,
  POSICIONES,
  PUNTOS_CIELO,
  PUNTOS_PERSONALES,
  type PuntoCielo,
  SIN_CONTACTOS,
  TEXTO_CIERRE,
} from "@/lib/luna-nueva-sagitario-textos";
import { casasDelRecorrido, grados, posicion, ROMAN, type GuideContent, type GuideSection } from "@/lib/venus-guia";

export type LunaGuide = GuideContent;

const SAGITARIO = 8;
const signoDe = (lon: number) => Math.floor((((lon % 360) + 360) % 360) / 30);
const norm = (x: number) => ((x % 360) + 360) % 360;
const lista = (items: string[]) => (items.length <= 1 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} y ${items[items.length - 1]}`);
/** «casa VI (la rutina, el trabajo diario y el cuidado)» */
const casaConTema = (h: number) => `casa ${ROMAN[h - 1]} (${CASAS[h - 1].tema})`;

/** Casa por signos enteros (la de las respuestas de Instagram): Sagitario contado desde el signo del ascendente. */
export const casaSignosEnteros = (ascSign: number) => ((SAGITARIO - ascSign + 12) % 12) + 1;

/** Si un grado cae a menos de `margen` grados de una cúspide, la casa vecina y la distancia. */
export function cuspideCercana(lon: number, cusps: number[], margen = 2): { vecina: number; distancia: number } | null {
  const h = houseOf(lon, cusps);
  const desdeInicio = norm(lon - cusps[h - 1]);
  const hastaFinal = norm(cusps[h % 12] - lon);
  if (desdeInicio < margen && desdeInicio <= hastaFinal) return { vecina: h === 1 ? 12 : h - 1, distancia: desdeInicio };
  if (hastaFinal < margen) return { vecina: (h % 12) + 1, distancia: hastaFinal };
  return null;
}

export type ContactoLuna = { cuerpo: string; natal: number; punto: PuntoCielo; aspecto: keyof typeof ASPECTOS; orbe: number };

/** Para cada punto de la carta, el contacto más cercano (conjunción, cuadratura u oposición) con los puntos del ciclo. */
export function contactosLuna(chart: Chart, max = 4): ContactoLuna[] {
  const natales: { id: string; lon: number; orbe: number }[] = (["sun", "moon", "mercury", "venus", "mars", "jupiter"] as BodyId[]).flatMap((id) => {
    // Sin hora de nacimiento la Luna puede variar hasta 7° en el día: no se compara.
    if (id === "moon" && chart.input.timeUnknown) return [];
    const b = chart.bodies.find((x) => x.id === id);
    return b ? [{ id, lon: b.longitude, orbe: 3 }] : [];
  });
  if (chart.angles) {
    natales.push({ id: "asc", lon: chart.angles.asc, orbe: 2 });
    natales.push({ id: "mc", lon: chart.angles.mc, orbe: 2 });
  }

  const found: ContactoLuna[] = [];
  for (const n of natales) {
    let best: ContactoLuna | null = null;
    for (const p of PUNTOS_CIELO) {
      const d = Math.abs(angleDiff(n.lon, p.longitud));
      const options: [keyof typeof ASPECTOS, number][] = [
        ["conjuncion", d],
        ["cuadratura", Math.abs(d - 90)],
        ["oposicion", Math.abs(d - 180)],
      ];
      for (const [aspecto, orbe] of options) {
        if (orbe <= n.orbe && (!best || orbe < best.orbe)) best = { cuerpo: n.id, natal: n.lon, punto: p, aspecto, orbe };
      }
    }
    if (best) found.push(best);
  }
  return found.sort((a, b) => a.orbe - b.orbe).slice(0, max);
}

export function buildLunaGuide(chart: Chart, nombre: string): LunaGuide {
  if (!chart.angles || !chart.houses) throw new Error("La guía necesita ascendente y casas.");
  const { cusps } = chart.houses;
  const casaDe = (lon: number) => houseOf(lon, cusps);
  const ascendente = signoDe(chart.angles.asc);
  const casa = casaDe(LUNA_NUEVA_LONGITUD);
  const aproximada = chart.houses.systemUsed !== "placidus";
  const c = CASAS[casa - 1];
  const a = ASCENDENTES[ascendente];
  const secciones: GuideSection[] = [];

  // 1. El cielo
  secciones.push({ titulo: "Qué pasa en el cielo", texto: INTRO_CIELO });

  // 2. El ascendente y su regente
  const regentes = a.regentes.map((r, i) => {
    const h = casaDe(r.longitud);
    // La frase empieza por «En tu carta, …»: «la Luna» y «el Sol» van en minúscula.
    // El regente de Cáncer (la Luna) y el de Leo (el Sol) forman la propia Luna nueva.
    if (Math.abs(r.longitud - LUNA_NUEVA_LONGITUD) < 0.01) return r.nombre === "la Luna" ? `la Luna nueva cae en tu casa ${ROMAN[h - 1]}` : `${r.nombre}, junto a la Luna nueva, está en tu casa ${ROMAN[h - 1]}`;
    return i === 0 ? `${r.nombre} está estos días en tu ${casaConTema(h)}` : `${r.nombre}, en tu ${casaConTema(h)}`;
  });
  const gradoAsc = chart.angles.asc % 30;
  const vecinoAsc = gradoAsc < 1 ? (ascendente + 11) % 12 : gradoAsc > 29 ? (ascendente + 1) % 12 : null;
  secciones.push({
    titulo: `Tu ascendente: ${SIGN_NAMES[ascendente]}`,
    texto:
      `Tu ascendente es ${SIGN_NAMES[ascendente]} (a ${grados(chart.angles.asc % 30)}). Es el signo que asomaba por el horizonte del este cuando naciste, y desde él se reparten tus casas: cada casa es un terreno de tu vida y dice dónde cae cada parte del cielo. La hora y el lugar de nacimiento que diste las fijan; con una hora aproximada, pueden desplazarse una.\n\n` +
      (vecinoAsc !== null
        ? `*Tu ascendente está a menos de un grado del cambio de signo: con unos minutos de diferencia en la hora de nacimiento, sería ${SIGN_NAMES[vecinoAsc]}. Si no tienes la hora exacta, tenlo en cuenta al leer esta guía.*\n\n`
        : "") +
      `${a.relacion}\n\n**Tu regente.** ${a.regente} En tu carta, ${lista(regentes)}.` +
      (aproximada ? "\n\n*En la latitud de tu lugar de nacimiento las casas Placidus no se pueden calcular con exactitud, así que las casas de esta guía son aproximadas.*" : ""),
  });

  // 3. La casa de la Luna nueva
  const enteros = casaSignosEnteros(ascendente);
  const cercana = cuspideCercana(LUNA_NUEVA_LONGITUD, cusps);
  secciones.push({
    titulo: `La Luna nueva cae en tu casa ${ROMAN[casa - 1]}`,
    texto:
      c.luna +
      (enteros !== casa
        ? `\n\n*Si en Instagram leíste otra casa para tu ascendente, es por el método. Allí se cuenta por signos enteros, solo con el signo del ascendente, y para ti saldría la casa ${ROMAN[enteros - 1]}. Aquí se calcula con Placidus, el sistema de la web, con tu hora y tu lugar de nacimiento.*`
        : "") +
      (cercana
        ? `\n\n*Con tu hora de nacimiento, la Luna nueva (${GRADO_LUNA_NUEVA}) cae a ${grados(cercana.distancia)} del límite con tu ${casaConTema(cercana.vecina)}. Si la hora no es exacta, podría caer en esa casa: lee estas líneas pensando también en ella.*`
        : "") +
      `\n\n` +
      `**Una creencia para revisar.** Por ejemplo: ${c.creencia} Pregúntate de dónde viene y si todavía te sirve, y escribe a su lado la que quieres probar estas semanas.\n\n` +
      `**Tres preguntas para llevarte:**\n\n${c.preguntas.map((p) => `- *${p}*`).join("\n")}\n\n` +
      `**Un gesto para empezar.** ${c.gesto}`,
  });

  // 4. Júpiter, el regente de la Luna nueva
  const casaJupiter = casaDe(POSICIONES.jupiterRetro);
  const casaJupiterDirecto = casaDe(POSICIONES.jupiterDirecto);
  const recorrido = casasDelRecorrido(POSICIONES.jupiterRetro, POSICIONES.jupiterDirecto, cusps);
  const recorridoTexto =
    recorrido.length === 1
      ? `En tu carta, todo su retroceso, de 27°01′ a 17°00′ de Leo, ocurre en tu ${casaConTema(casaJupiter)}.`
      : `En tu carta, se detiene en tu ${casaConTema(casaJupiter)} y retrocede hasta tu ${casaConTema(casaJupiterDirecto)}, donde vuelve a avanzar en abril${recorrido.length > 2 ? `, después de cruzar ${recorrido.length - 2 === 1 ? "la casa" : "las casas"} ${lista(recorrido.slice(1, -1).map((h) => ROMAN[h - 1]))}` : ""}.`;
  const union =
    casa === casaJupiter
      ? `La Luna nueva y su regente están en la misma casa de tu carta, así que todo el ciclo se concentra en ${c.tema}.`
      : `**Lo que une las dos casas.** En la tradición, el regente de una lunación dice por dónde se canaliza lo que empieza. Lo que siembras en tu ${casaConTema(casa)} se trabaja este invierno a través de tu ${casaConTema(casaJupiter)}.`;
  secciones.push({
    titulo: `Júpiter, el regente, en tu casa ${ROMAN[casaJupiter - 1]}`,
    texto: `${JUPITER_INTRO}\n\n${recorridoTexto}\n\n${recorrido.map((h) => CASAS[h - 1].jupiter).join("\n\n")}\n\n${union}\n\n${JUPITER_ABRIL}`,
  });

  // 5. Los otros planetas de esos días
  const cSat = casaDe(POSICIONES.saturno);
  const cNep = casaDe(POSICIONES.neptuno);
  const estacionesCarta =
    cSat === cNep
      ? `los dos se detienen en tu ${casaConTema(cSat)}: ahí ${OTROS.saturno}, y ${OTROS.neptuno}. ${OTROS.neptunoNota}`
      : `Saturno se detiene en tu ${casaConTema(cSat)}: ahí ${OTROS.saturno}. Neptuno lo hace en tu ${casaConTema(cNep)}: ahí ${OTROS.neptuno}. ${OTROS.neptunoNota}`;
  const cMer = casaDe(POSICIONES.mercurio);
  const cUra = casaDe(POSICIONES.urano);
  const cMar = casaDe(POSICIONES.marte);
  const cVen = casaDe(POSICIONES.venusCuadratura);
  const cPlu = casaDe(POSICIONES.plutonCuadratura);
  const cQui = casaDe(POSICIONES.quironDirecto);
  secciones.push({
    titulo: "Los otros planetas de esos días",
    texto: [
      `### Saturno y Neptuno vuelven a avanzar\n\n${OTROS.estaciones}\n\n**En tu carta:** ${estacionesCarta}`,
      `### Mercurio, Marte y Urano: el ruido de los días\n\n${OTROS.tcuadrada}\n\n**En tu carta:** Mercurio pasa por tu ${casaConTema(cMer)}, Urano por tu ${casaConTema(cUra)} y Marte, en el vértice, por tu ${casaConTema(cMar)}: es en esa casa donde más puede notarse la tensión. ${OTROS.tcuadradaCierre}`,
      `### Venus y Plutón: la última cuadratura\n\n${OTROS.venusPluton}\n\n**En tu carta:** la cuadratura une tu ${casaConTema(cVen)}, donde está Venus, con tu ${casaConTema(cPlu)}, donde está Plutón. Es ahí donde se cierra la revisión.`,
      `### Quirón y Júpiter\n\n${OTROS.quiron}\n\n**En tu carta:** Quirón está en tu ${casaConTema(cQui)}: ${OTROS.quironCierre}`,
    ].join("\n\n"),
  });

  // 6. Júpiter natal
  const jupiter = chart.bodies.find((b) => b.id === "jupiter");
  if (jupiter) {
    secciones.push({
      titulo: `Tu Júpiter natal en ${SIGN_NAMES[jupiter.sign]}`,
      texto:
        `${JUPITER_SIGNOS[jupiter.sign]}` +
        (jupiter.house ? `\n\nTu Júpiter está en la ${casaConTema(jupiter.house)}: es ahí donde más fácilmente encuentras sentido y confianza.` : "") +
        (jupiter.retrograde ? `\n\n${JUPITER_NATAL_RETROGRADO}` : ""),
    });
  }

  // 7. Contactos por grado
  const toques = contactosLuna(chart);
  secciones.push({
    titulo: "Lo que toca tu carta",
    texto: toques.length
      ? "Estos son los puntos de tu carta que el cielo de este ciclo toca por grado, del contacto más exacto al menos exacto. Un contacto por grado es lo que convierte un tránsito de todo el mundo en algo tuyo.\n\n" +
        toques
          .map((t) => {
            const p = PUNTOS_PERSONALES[t.cuerpo];
            return `**${p.nombre} natal, ${posicion(t.natal)}.** Está ${ASPECTOS[t.aspecto]} ${t.punto.nombre} (${t.punto.fecha}, ${t.punto.grado}), con un orbe de ${grados(t.orbe)}. ${t.punto.matiz} ${p.texto} ${ASPECTO_MATIZ[t.aspecto]}`;
          })
          .join("\n\n")
      : SIN_CONTACTOS,
  });

  // 8. El ciclo, fase a fase
  const cCre = casaDe(POSICIONES.cuartoCreciente);
  const cLlena = casaDe(POSICIONES.lunaLlena);
  const cMen = casaDe(POSICIONES.cuartoMenguante);
  const cEnero = casaDe(POSICIONES.lunaNuevaEnero);
  secciones.push({
    titulo: "El ciclo, fase a fase",
    texto: [
      `### ${FASES.siembra.titulo}\n\n${FASES.siembra.texto}\n\n**En tu carta:** la Luna nueva siembra en tu casa ${ROMAN[casa - 1]} y Júpiter se detiene en tu casa ${ROMAN[casaJupiter - 1]}.`,
      `### ${FASES.impulso.titulo}\n\n${FASES.impulso.texto}\n\n**En tu carta:** el cuarto creciente cae en tu ${casaConTema(cCre)}: es ahí donde puede aparecer el primer obstáculo.`,
      `### ${FASES.llena.titulo}\n\n${FASES.llena.texto}\n\n**En tu carta:** la Luna llena ilumina tu ${casaConTema(cLlena)}.`,
      `### ${FASES.cierre.titulo}\n\n${FASES.cierre.texto}\n\n**En tu carta:** el cuarto menguante cae en tu casa ${ROMAN[cMen - 1]}, y la Luna nueva del 7 de enero, en tu ${casaConTema(cEnero)}: ahí empieza el ciclo siguiente.`,
    ].join("\n\n"),
  });

  // 9. Fechas
  secciones.push({
    titulo: "Fechas clave",
    texto: `*Horas de Madrid.*\n\n${CALENDARIO.map((f) => `- **${f.fecha}.** ${f.texto}`).join("\n")}`,
  });

  const sol = chart.bodies.find((b) => b.id === "sun");
  const luna = chart.bodies.find((b) => b.id === "moon");
  const tuyos =
    sol && luna && jupiter
      ? ` En tu caso, un Sol en ${SIGN_NAMES[sol.sign]}, una Luna en ${SIGN_NAMES[luna.sign]} y un Júpiter en ${SIGN_NAMES[jupiter.sign]} viven este ciclo a su manera.`
      : "";

  return {
    nombre,
    ascendente,
    casa,
    aproximada,
    secciones,
    cta: {
      texto: `${TEXTO_CIERRE}${tuyos}\n\nCrea tu carta natal gratis y mírala completa. Después podrás preguntarle a Alshain, el asistente de Códice Orbital, cómo afecta la Luna nueva en Sagitario a tu carta.`,
      boton: "Crear mi carta natal",
      ruta: `/registro?siguiente=${encodeURIComponent("/carta/nueva?origen=luna-sagitario")}`,
    },
  };
}

/** Correo con la guía (misma maqueta que las guías de Venus y Plutón). */
export function lunaGuideEmail(g: LunaGuide) {
  return guiaEmail(g, {
    asunto: "Tu guía de la Luna nueva en Sagitario",
    titulo: "Tu guía de la Luna nueva en Sagitario",
    introduccion:
      "Esta guía lee la Luna nueva del 9 de diciembre y el ciclo que abre sobre tu carta. Está hecha con tu fecha, tu hora y tu lugar de nacimiento. Tómate unos minutos: se lee en diez.",
  });
}
