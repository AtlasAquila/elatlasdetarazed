/**
 * Datos del evento «Luna nueva en Sagitario» (diciembre de 2026) que se le dan a Alshain cuando la persona llega
 * desde la guía de la campaña. Los datos del cielo salen de herramientas/efemerides.py; las horas están en UTC.
 */

import { houseOf } from "@/lib/engine";
import type { Chart } from "@/lib/engine/types";
import { LUNA_NUEVA_LONGITUD } from "@/lib/luna-nueva-sagitario";
import { contactosLuna } from "@/lib/luna-nueva-sagitario-guia";
import { ASPECTOS, POSICIONES, PUNTOS_PERSONALES } from "@/lib/luna-nueva-sagitario-textos";
import { casasDelRecorrido, grados, posicion, ROMAN } from "@/lib/venus-guia";

const CIELO = `Cielo en la Luna nueva del mié 09/12/2026 00:52 UTC: Sol y Luna a 16°57′ de Sagitario · Mercurio a 4°04′ de Sagitario (en exilio) · Venus a 3°13′ de Escorpio (en exilio) · Marte a 4°43′ de Virgo · Júpiter a 27°00′ de Leo · Saturno a 7°56′ de Aries, retrógrado (en caída) · Urano a 3°08′ de Géminis, retrógrado · Neptuno a 1°37′ de Aries, retrógrado · Plutón a 3°44′ de Acuario · Quirón a 26°38′ de Aries, retrógrado · Nodo Norte a 22°49′ de Acuario.
La Luna nueva no forma aspectos cerrados con otros planetas (Saturno y Júpiter quedan a 9° y 10° del trígono). Su regente, Júpiter (en Leo), está en recepción mutua con el Sol (en Sagitario). Configuración del momento: T-cuadrada con vértice en Marte (Mercurio oposición Urano, Marte cuadratura Mercurio, Marte cuadratura Urano). Stellium en Aries: Saturno, Neptuno y Quirón.
Hilo del evento: Sagitario es, en la tradición, el signo del sentido (hacia dónde vas, en qué crees, qué se te ha quedado pequeño), y su regente se pone retrógrado cuatro días después: un ciclo para revisar las creencias y buscar el sentido más dentro que fuera.

Fechas del ciclo (horas en UTC):
- 08/12 10:29: Mercurio oposición Urano (3°09′ de Sagitario/Géminis).
- 09/12 00:52: Luna nueva a 16°57′ de Sagitario. 13:40: Mercurio cuadratura Marte (4°53′ de Sagitario/Virgo). 18:38: Venus cuadratura Plutón (3°45′ de Escorpio/Acuario), la tercera y última de la serie (las anteriores, el 15/09 y el 20/10, esta con Venus retrógrado). 20:19 y 21:06: la Luna forma trígono con Quirón y con Júpiter.
- 10/12 23:31: Saturno se detiene directo a 7°56′ de Aries (retrógrado desde el 26/07).
- 12/12 22:17: Neptuno se detiene directo a 1°37′ de Aries (retrógrado desde el 07/07).
- 13/12 00:57: Júpiter se detiene retrógrado a 27°01′ de Leo. Retrocede hasta 17°00′ de Leo, donde se detiene directo el 13/04/2027 a las 02:11, a 3′ del trígono exacto con el grado de esta Luna nueva.
- 15/12: Venus sale de la sombra de su retrogradación.
- 17/12 05:42: cuarto creciente a 25°17′ de Piscis.
- 18/12 08:45 y 21:21: el Sol forma trígono con Quirón y con Júpiter (retrógrado).
- 21/12 20:50: el Sol entra en Capricornio (solsticio de diciembre).
- 24/12 01:28: Luna llena a 2°14′ de Cáncer.
- 30/12 18:59: cuarto menguante a 9°05′ de Libra.
- 03/01/2027 16:59: Júpiter (retrógrado) trígono Quirón (retrógrado), a 26°16′ de Leo/Aries.
- 06/01 08:31: Quirón se detiene directo a 26°16′ de Aries.
- 07/01 20:25: Luna nueva a 17°18′ de Capricornio; se cierra el ciclo.
- 10/01 12:59: Marte se detiene retrógrado a 10°26′ de Virgo (ya fuera del ciclo).`;

/** Texto de datos del evento y de cómo toca la carta de esta persona. */
export function lunaEventFactsText(chart: Chart) {
  const out: string[] = [CIELO, "", "CÓMO TOCA EL EVENTO LA CARTA DE ESTA PERSONA (calculado)"];

  if (chart.houses && chart.angles && !chart.input.timeUnknown) {
    const { cusps } = chart.houses;
    const casa = (lon: number) => ROMAN[houseOf(lon, cusps) - 1];
    out.push(`- La Luna nueva (16°57′ de Sagitario) cae en su casa ${casa(LUNA_NUEVA_LONGITUD)}.`);
    out.push(
      `- Júpiter, regente de la Luna nueva, se detiene retrógrado (27°01′ de Leo) en su casa ${casa(POSICIONES.jupiterRetro)} y directo (17°00′ de Leo) en su casa ${casa(POSICIONES.jupiterDirecto)}. Casas que recorre, en orden: ${casasDelRecorrido(POSICIONES.jupiterRetro, POSICIONES.jupiterDirecto, cusps)
        .map((h) => ROMAN[h - 1])
        .join(", ")}.`,
    );
    out.push(`- Saturno se detiene directo en su casa ${casa(POSICIONES.saturno)}; Neptuno, en su casa ${casa(POSICIONES.neptuno)}.`);
    out.push(`- T-cuadrada: Mercurio en su casa ${casa(POSICIONES.mercurio)}, Urano en su casa ${casa(POSICIONES.urano)} y Marte (vértice) en su casa ${casa(POSICIONES.marte)}.`);
    out.push(`- Venus cuadratura Plutón: Venus en su casa ${casa(POSICIONES.venusCuadratura)}, Plutón en su casa ${casa(POSICIONES.plutonCuadratura)}.`);
    out.push(`- Quirón se detiene directo en su casa ${casa(POSICIONES.quironDirecto)}.`);
    out.push(
      `- Fases: cuarto creciente en su casa ${casa(POSICIONES.cuartoCreciente)}, Luna llena en su casa ${casa(POSICIONES.lunaLlena)}, cuarto menguante en su casa ${casa(POSICIONES.cuartoMenguante)} y Luna nueva del 07/01 en su casa ${casa(POSICIONES.lunaNuevaEnero)}.`,
    );
    if (chart.houses.systemUsed !== "placidus") out.push("- Las casas son aproximadas (Placidus no se puede calcular en esa latitud).");
  } else {
    out.push("- Esta persona no tiene hora de nacimiento: no hay casas ni ascendente. No hables de casas.");
  }

  const jupiter = chart.bodies.find((b) => b.id === "jupiter");
  if (jupiter) out.push(`- Su Júpiter natal está en ${posicion(jupiter.longitude)}${jupiter.house ? `, casa ${ROMAN[jupiter.house - 1]}` : ""}${jupiter.retrograde ? " y es retrógrado" : ""}.`);

  const toques = contactosLuna(chart, 6);
  if (toques.length) {
    out.push("- Contactos por grado (conjunción, cuadratura u oposición; orbe máximo 3°, 2° con el ascendente y el Medio Cielo):");
    for (const t of toques) {
      out.push(`  · ${PUNTOS_PERSONALES[t.cuerpo].nombre} natal (${posicion(t.natal)}) ${ASPECTOS[t.aspecto]} ${t.punto.nombre} (${t.punto.fecha}, ${t.punto.grado}), orbe ${grados(t.orbe)}.`);
    }
  } else {
    out.push("- Ningún punto personal (Sol, Luna, Mercurio, Venus, Marte, Júpiter, ascendente, Medio Cielo) recibe un contacto exacto por grado de los puntos clave del ciclo. El evento se vive sobre todo por las casas.");
  }
  return out.join("\n");
}
