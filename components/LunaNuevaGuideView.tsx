import Link from "next/link";
import { RichText } from "@/components/RichText";
import type { LunaGuide } from "@/lib/luna-nueva-sagitario-guia";

/** La guía personal de la Luna nueva en Sagitario en pantalla. `aviso` es la nota sobre el correo. */
export function LunaNuevaGuideView({ guide, aviso }: { guide: LunaGuide; aviso?: string }) {
  return (
    <div className="venus-guide" role="status">
      <p className="kicker">{guide.nombre ? `Tu guía, ${guide.nombre}` : "Tu guía"}</p>
      <h3>Tu guía de la Luna nueva en Sagitario</h3>
      <p className="small muted">{aviso ? `${aviso} ` : ""}Se lee en unos diez minutos.</p>
      {guide.secciones.map((s) => (
        <section key={s.titulo} className="venus-guide-section">
          <h4>{s.titulo}</h4>
          <RichText text={s.texto} />
        </section>
      ))}
      <section className="venus-guide-cta">
        <RichText text={guide.cta.texto} />
        <Link href={guide.cta.ruta} className="btn btn-primary">
          {guide.cta.boton} →
        </Link>
      </section>
    </div>
  );
}
