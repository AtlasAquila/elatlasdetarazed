import type { Metadata } from "next";
import Link from "next/link";
import { ChartWheel } from "@/components/ChartWheel";
import { LunaNuevaGuideForm } from "@/components/LunaNuevaGuideForm";
import { computeChart } from "@/lib/engine";

const TITLE = "Luna nueva en Sagitario: 9 de diciembre de 2026";
const DESCRIPTION = "Tu guía gratuita: en qué casa de tu carta cae la Luna nueva en Sagitario y qué te trae, con Júpiter retrógrado y el ciclo hasta el 7 de enero.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: { title: TITLE, description: DESCRIPTION },
};

/** Los cuerpos que se ven en la rueda del cielo. */
const SHOW = new Set(["sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto", "chiron"]);

/** El cielo en el instante de la Luna nueva (9/12/2026 00:52 UTC). Las casas no se muestran: dependen de cada persona. */
const cielo = computeChart({ year: 2026, month: 12, day: 9, hour: 0, minute: 52, timeZone: "UTC", latitude: 40.4168, longitude: -3.7038, houseSystem: "placidus" });

export default function LunaNuevaSagitarioPage() {
  return (
    <>
      <section className="hero venus-hero">
        <div className="container">
          <p className="kicker">Luna nueva en Sagitario · 9 de diciembre de 2026</p>
          <h1>Luna nueva en Sagitario</h1>
          <p className="hero-intro-body">
            La madrugada del 9 de diciembre empieza un ciclo nuevo en el signo del sentido. Cuatro días después, su regente, Júpiter, se detiene y empieza a retroceder. Es un buen momento para revisar en qué crees, hacia dónde vas y qué se te ha quedado pequeño.
          </p>
          <a href="#guia" className="btn btn-primary">
            Quiero saber en qué casa me cae esta Luna nueva →
          </a>
        </div>
      </section>

      <section className="section">
        <div className="container reading">
          <h2 className="venus-caps">¿Qué está pasando en el cielo el 9 de diciembre?</h2>
          <ol className="venus-steps">
            <li>
              <strong>Luna nueva a 16°57′ de Sagitario (01:52, hora de Madrid):</strong> el Sol y la Luna se juntan y empieza un ciclo de cuatro semanas sobre el sentido, las creencias y el horizonte.
            </li>
            <li>
              <strong>Júpiter, su regente, en recepción mutua con el Sol:</strong> Júpiter está en Leo, el signo del Sol, y el Sol en Sagitario, el de Júpiter. Cada uno guarda la casa del otro.
            </li>
            <li>
              <strong>El 13 de diciembre, Júpiter se pone retrógrado</strong> a 27°01′ de Leo, hasta el 13 de abril: este invierno, el sentido se busca más dentro que fuera.
            </li>
            <li>
              <strong>Alrededor, el cielo cambia de ritmo:</strong> Saturno y Neptuno vuelven a avanzar el 11 y el 12, Mercurio, Marte y Urano forman una T-cuadrada y Venus cuadra con Plutón por tercera y última vez.
            </li>
          </ol>
          <p className="venus-result">
            <strong>Resultado: un comienzo pequeño con mucho horizonte.</strong> No pide grandes promesas: pide elegir una dirección y dar el primer paso.
          </p>
          <p className="small muted">La interpretación habla de tendencias, no de destinos.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <figure className="wheel-block" style={{ margin: "0 auto", maxWidth: 560 }}>
            <ChartWheel chart={cielo} show={SHOW} hideHouses />
            <figcaption className="small muted" style={{ textAlign: "center", marginTop: 12 }}>
              El cielo en el momento de la Luna nueva: 9 de diciembre de 2026, 01:52 (hora de Madrid). Sin casas, porque las casas dependen de tu hora y tu lugar de nacimiento.
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="section" id="guia">
        <div className="container">
          <div className="venus-box">
            <h2 className="venus-caps">¿Dónde cae esta Luna nueva en tu carta?</h2>
            <p className="lead">No es igual para todos. Depende de tu ascendente y de tu hora de nacimiento.</p>
            <p>
              Te preparé una guía gratuita con la casa exacta de tu carta en la que cae esta Luna nueva y lo que te trae, lo que significa para tu ascendente, dónde se detiene Júpiter en tu carta, cómo te tocan los demás planetas de esos días y el ciclo fase a fase hasta la siguiente Luna nueva, el 7 de enero.
            </p>
            <LunaNuevaGuideForm />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container reading venus-final">
          <h2>¿Quieres que lo miremos en tu carta?</h2>
          <p className="lead">Esta guía parte de tu ascendente y tus casas. En tu carta natal completa vemos cómo conversan tus planetas con esta Luna nueva y con Júpiter, y puedes preguntarle a Alshain lo que quieras sobre ella.</p>
          <Link href="/carta" className="btn btn-primary">
            Conocer mi carta natal
          </Link>
        </div>
      </section>
    </>
  );
}
