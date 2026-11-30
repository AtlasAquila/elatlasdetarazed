/**
 * Campaña «Luna nueva en Sagitario» (9 de diciembre de 2026).
 * Este archivo no importa nada pesado: lo usan también componentes del navegador (el chat de Alshain).
 * Los datos del cielo salen de herramientas/efemerides.py; los textos de la guía, de lib/luna-nueva-sagitario-textos.ts.
 */

/** Identificador del evento que Alshain puede interpretar y pregunta que se le sugiere desde la guía. */
export const EVENTO_LUNA_SAGITARIO = "luna-nueva-sagitario";
export const LUNA_SAGITARIO_PREGUNTA = "¿Cómo afecta la Luna nueva en Sagitario a mi carta?";

/**
 * Las peticiones se guardan en la tabla `venus_guia`, que admite varias campañas con su columna `campana`:
 * así esta guía no necesita una tabla nueva en Supabase.
 */
export const CAMPANA_LUNA_SAGITARIO = "luna-nueva-sagitario-2026";

/** Longitud eclíptica de la Luna nueva del 9/12/2026 (00:52 UTC): 16°57′ de Sagitario. */
export const LUNA_NUEVA_LONGITUD = 240 + 16 + 57 / 60;
