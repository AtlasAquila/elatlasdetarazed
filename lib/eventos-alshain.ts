/**
 * Eventos del cielo que Alshain puede interpretar cuando la persona llega desde la guía de una campaña.
 * Este archivo no importa nada pesado: lo usa también el chat del navegador.
 * Los datos de cada evento para Alshain se montan en app/api/asistente/route.ts.
 */

import { EVENTO_LUNA_SAGITARIO, LUNA_SAGITARIO_PREGUNTA } from "@/lib/luna-nueva-sagitario";
import { EVENTO_VENUS, VENUS_PREGUNTA } from "@/lib/venus-retrogrado";

export type EventoAlshain = {
  /** Valor de `?origen=` (al crear la carta) y de `?pregunta=` (en el chat). */
  origen: string;
  /** Identificador que el chat manda a /api/asistente. */
  evento: string;
  /** Pregunta sugerida en el chat. */
  pregunta: string;
  /** «la guía de …», para los avisos. */
  guia: string;
  /** Qué podrá preguntar, para el aviso de /carta/nueva: «… te propondrá preguntar <tema>». */
  tema: string;
};

export const EVENTOS_ALSHAIN: EventoAlshain[] = [
  {
    origen: "venus",
    evento: EVENTO_VENUS,
    pregunta: VENUS_PREGUNTA,
    guia: "la guía de Venus retrógrado",
    tema: "cómo afecta la Luna Nueva con Venus retrógrado en Escorpio a tu carta",
  },
  {
    origen: "luna-sagitario",
    evento: EVENTO_LUNA_SAGITARIO,
    pregunta: LUNA_SAGITARIO_PREGUNTA,
    guia: "la guía de la Luna nueva en Sagitario",
    tema: "cómo afecta la Luna nueva en Sagitario a tu carta",
  },
];

export const eventoPorOrigen = (origen?: string | null) => EVENTOS_ALSHAIN.find((e) => e.origen === origen);

/**
 * El evento activo en una conversación: el que manda el chat al pulsar la pregunta sugerida o, si no, el de la
 * última pregunta sugerida que hay en el historial (así se mantiene en las preguntas siguientes).
 */
export function eventoActivo(evento: string | undefined, historial: { role: string; content: string }[]) {
  const directo = EVENTOS_ALSHAIN.find((e) => e.evento === evento);
  if (directo) return directo;
  for (let i = historial.length - 1; i >= 0; i--) {
    const m = historial[i];
    if (m.role !== "user") continue;
    const e = EVENTOS_ALSHAIN.find((x) => x.pregunta === m.content);
    if (e) return e;
  }
  return undefined;
}
