"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { requestLunaGuide, type LunaGuideState } from "@/app/actions/luna-nueva-sagitario";
import { BirthDateTimeFields } from "@/components/BirthDateTimeFields";
import { PlacePicker } from "@/components/PlacePicker";
import { LunaNuevaGuideView } from "@/components/LunaNuevaGuideView";

/** Formulario de la guía de la Luna nueva en Sagitario. */
export function LunaNuevaGuideForm() {
  const [state, action, pending] = useActionState<LunaGuideState, FormData>(requestLunaGuide, {});
  const [porCorreo, setPorCorreo] = useState(false);

  if (state.guide) {
    const aviso =
      state.email === "enviado"
        ? "Te la hemos enviado también por correo."
        : state.email === "anterior"
          ? "Ese correo ya había pedido la guía, así que no te la reenviamos."
          : state.email === "no"
            ? "No hemos podido enviártela por correo; guarda esta página."
            : "Guarda esta página si quieres volver a leerla.";
    return <LunaNuevaGuideView guide={state.guide} aviso={aviso} />;
  }

  return (
    <form action={action} className="form">
      {/* Campo trampa contra automatismos: se oculta a las personas. */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-9999px" }}>
        <label htmlFor="luna-web">No rellenes este campo</label>
        <input id="luna-web" name="web" tabIndex={-1} autoComplete="off" />
      </div>
      <BirthDateTimeFields idPrefix="luna" />
      <PlacePicker />
      <div className="field">
        <label htmlFor="luna-nombre">Tu nombre (opcional)</label>
        <input id="luna-nombre" name="nombre" className="input" maxLength={80} autoComplete="given-name" />
      </div>
      <label className="check">
        <input type="checkbox" name="enviar_correo" checked={porCorreo} onChange={(e) => setPorCorreo(e.target.checked)} />
        <span>Quiero recibir también la guía en mi correo.</span>
      </label>
      {porCorreo && (
        <div className="field">
          <label htmlFor="luna-email">Tu correo</label>
          <input id="luna-email" name="email" type="email" className="input" required autoComplete="email" placeholder="nombre@correo.com" />
          <p className="small muted" style={{ margin: "6px 0 0" }}>
            Lo guardamos solo para enviarte la guía, según la <Link href="/privacidad">política de privacidad</Link>.
          </p>
        </div>
      )}
      {state.error && (
        <p className="notice notice-error" role="alert">
          {state.error}
        </p>
      )}
      <div>
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "Calculando…" : "Ver mi guía gratis"}
        </button>
      </div>
      <p className="small muted" style={{ margin: 0 }}>
        La guía aparece en pantalla al momento. Guardamos tus datos de nacimiento para calcularla (<Link href="/privacidad">privacidad</Link>).
      </p>
    </form>
  );
}
