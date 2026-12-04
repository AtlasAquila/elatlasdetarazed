"use client";

import { IBM_Plex_Mono, IBM_Plex_Sans, Unbounded } from "next/font/google";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { moonPhasePath } from "@/components/ChartWheel";
import { angleDiff, bodyLongitude, computeChart } from "@/lib/engine";
import { ASPECT_LABELS, BODY_LABELS, SIGN_GLYPHS, SIGN_NAMES, degMin, formatOrb, g } from "@/lib/engine/labels";
import type { BodyId, Chart } from "@/lib/engine/types";

/**
 * El cielo en directo, como un instrumento: la Tierra en el centro y cada astro en su anillo,
 * en el grado del zodiaco donde se ve. Se recalcula en el navegador de quien lo mira, con el
 * mismo motor que /carta y sin llamadas al servidor mientras se mueve el tiempo.
 * Sin casas (dependen del lugar de cada visitante). Incluye Quirón y Lilith media.
 * Al tocar un astro se ven su posición, su velocidad y sus aspectos de ese momento.
 * La zona horaria solo cambia cómo se escribe la fecha (el instante calculado es el mismo);
 * cada visitante elige la suya y se recuerda en su navegador.
 */

// Tipografías propias del instrumento. No se precargan: el navegador las pide al abrir el desplegable.
const fuenteMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-orbita-mono", display: "swap", preload: false });
const fuenteTexto = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400"], variable: "--font-orbita-texto", display: "swap", preload: false });
const fuenteTitulo = Unbounded({ subsets: ["latin"], weight: ["400"], variable: "--font-orbita-titulo", display: "swap", preload: false });

type Astro = {
  id: BodyId;
  name: string;
  color: string;
  /** Palabras clave que acompañan al nombre en la ficha. */
  clave: string;
  /** Tamaño del punto, en centésimas del ancho del instrumento. */
  talla: number;
  /** Punto hueco: no es un cuerpo, sino un punto calculado. */
  hueco?: boolean;
};

/** De dentro afuera, en el orden de las esferas vistas desde la Tierra. */
const ASTROS: Astro[] = [
  { id: "moon", name: "Luna", color: "#e9eef7", clave: "Emoción y necesidades", talla: 2.7 },
  { id: "meanLilith", name: "Lilith", color: "#b9a2e8", clave: "Lo indómito y lo negado", talla: 1.4, hueco: true },
  { id: "mercury", name: "Mercurio", color: "#b9c2cf", clave: "Mente y palabra", talla: 1.9 },
  { id: "venus", name: "Venus", color: "#f3d9b0", clave: "Afecto y valor", talla: 1.9 },
  { id: "sun", name: "Sol", color: "#ffc56b", clave: "Identidad y vitalidad", talla: 3.2 },
  { id: "mars", name: "Marte", color: "#ff6b57", clave: "Impulso y deseo", talla: 1.9 },
  { id: "jupiter", name: "Júpiter", color: "#e0b48a", clave: "Expansión y sentido", talla: 1.9 },
  { id: "saturn", name: "Saturno", color: "#d8c27a", clave: "Límite y madurez", talla: 1.9 },
  { id: "chiron", name: "Quirón", color: "#8fd9a8", clave: "Herida y aprendizaje", talla: 1.4 },
  { id: "uranus", name: "Urano", color: "#7fe3e0", clave: "Cambio y ruptura", talla: 1.9 },
  { id: "neptune", name: "Neptuno", color: "#6f9bff", clave: "Sueño y disolución", talla: 1.9 },
  { id: "pluto", name: "Plutón", color: "#c79bd8", clave: "Transformación profunda", talla: 1.9 },
];
const INDICE = new Map<string, number>(ASTROS.map((a, i) => [a.id, i]));

const SPEEDS = [
  { label: "1 min", largo: "1 minuto", value: 1 / 1440 },
  { label: "1 h", largo: "1 hora", value: 1 / 24 },
  { label: "6 h", largo: "6 horas", value: 0.25 },
  { label: "1 día", largo: "1 día", value: 1 },
  { label: "1 sem", largo: "1 semana", value: 7 },
  { label: "1 mes", largo: "1 mes", value: 30 },
];

const CURATED_ZONES = [
  "UTC",
  "Europe/Madrid",
  "Europe/London",
  "Europe/Lisbon",
  "Europe/Paris",
  "Europe/Rome",
  "America/Mexico_City",
  "America/Bogota",
  "America/Lima",
  "America/Santiago",
  "America/Buenos_Aires",
  "America/Montevideo",
  "America/Caracas",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
];

const DIA = 86400000;
const MEDIO_DIA = DIA / 2;
/** Cinco años hacia atrás y hacia delante. */
const LIMITE = 1825;
/** La estela de cada astro: sus últimos diez días, en veinte tramos de medio día. */
const TRAMOS = 20;

// Geometría del instrumento (unidades del viewBox, 600 × 600).
const C = 300;
const R_ZODIACO_EXT = 286;
const R_ZODIACO_INT = 258;
const R_PRIMERO = 46;
const R_PASO = 18;
const radio = (i: number) => R_PRIMERO + i * R_PASO;

/** 0° de Aries a la izquierda; el zodiaco avanza en sentido antihorario, como en la rueda de la carta. */
function xy(lon: number, r: number): [number, number] {
  const a = ((180 + lon) * Math.PI) / 180;
  return [C + r * Math.cos(a), C - r * Math.sin(a)];
}
const f1 = (v: number) => v.toFixed(1);
const trazo = (lons: number[], r: number) =>
  lons
    .map((lon, k) => {
      const [x, y] = xy(lon, r);
      return `${k ? "L" : "M"}${f1(x)} ${f1(y)}`;
    })
    .join("");

const DIVISIONES = Array.from({ length: 12 }, (_, i) => trazo([i * 30], R_ZODIACO_INT) + trazo([i * 30], R_ZODIACO_EXT).replace("M", "L")).join("");
const MARCAS = Array.from({ length: 72 }, (_, i) => i * 5)
  .filter((lon) => lon % 30 !== 0)
  .map((lon) => trazo([lon], R_ZODIACO_INT) + trazo([lon], R_ZODIACO_INT + (lon % 10 === 0 ? 7 : 4)).replace("M", "L"))
  .join("");
const SIGNOS = SIGN_GLYPHS.map((glyph, i) => ({ glyph, p: xy(i * 30 + 15, 272) }));

function zoneLabel(id: string) {
  return id === "UTC" ? "UTC" : id.replace(/_/g, " ").replace(/\//g, " / ");
}

function chartAt(date: Date): Chart {
  return computeChart({
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
    hour: date.getUTCHours(),
    minute: date.getUTCMinutes(),
    timeZone: "UTC",
    latitude: 40.4168,
    longitude: -3.7038,
    houseSystem: "placidus",
  });
}

const posicion = (lon: number) => {
  const dm = degMin(lon);
  return `${dm.d}°${dm.m}′ ${SIGN_NAMES[Math.floor(((lon % 360) + 360) % 360 / 30)]}`;
};

/** Grados por día, con signo: tres decimales para los lentos, que si no se quedarían en «0,00». */
function velocidad(v: number) {
  const abs = Math.abs(v);
  return `${v < 0 ? "−" : "+"}${abs.toFixed(abs < 0.1 ? 3 : 2).replace(".", ",")}° al día`;
}

/** Distancia en el tiempo respecto a ahora: «+6 h», «−12 días», «+2,5 años». */
function desfase(dias: number) {
  const signo = dias > 0 ? "+" : "−";
  const abs = Math.abs(dias);
  if (abs < 1 / 24) return `${signo}${Math.max(1, Math.round(abs * 1440))} min`;
  if (abs < 1) return `${signo}${Math.round(abs * 24)} h`;
  if (abs < 60) {
    const n = Math.round(abs);
    return `${signo}${n} ${n === 1 ? "día" : "días"}`;
  }
  if (abs < 365) return `${signo}${Math.round(abs / 30.44)} meses`;
  return `${signo}${(abs / 365.25).toFixed(1).replace(".", ",")} años`;
}

function faseLunar(elongacion: number) {
  const cerca = (x: number) => Math.abs(angleDiff(elongacion, x)) < 6;
  if (cerca(0)) return "Luna nueva";
  if (cerca(90)) return "Cuarto creciente";
  if (cerca(180)) return "Luna llena";
  if (cerca(270)) return "Cuarto menguante";
  if (elongacion < 90) return "Luna creciente";
  if (elongacion < 180) return "Gibosa creciente";
  if (elongacion < 270) return "Gibosa menguante";
  return "Luna menguante";
}

const COLOR_ASPECTO = { tenso: "#ff8a7a", armónico: "#6f9bff", neutro: "#ffc56b" } as const;

export function LiveSkyWheel() {
  // El instante «ahora» se fija al montar en el navegador (nunca en el servidor), para que lo
  // que se dibuja sea siempre el cielo del momento en que se mira.
  const [epoch, setEpoch] = useState<number | null>(null);
  const [simDays, setSimDays] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [sel, setSel] = useState<BodyId>("moon");
  const [llegando, setLlegando] = useState(false);
  const [timeZone, setTimeZone] = useState("UTC");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [canFullscreen, setCanFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const escenaRef = useRef<HTMLDivElement | null>(null);
  const llegada = useRef({ hecha: false, activa: false, raf: 0 });
  const rejilla = useRef(new Map<number, number[]>());

  // Al montar: el instante actual, la zona guardada (o la del dispositivo) y si hay pantalla completa.
  useEffect(() => {
    setEpoch(Date.now());
    const el = containerRef.current as any;
    setCanFullscreen(Boolean(el && (el.requestFullscreen || el.webkitRequestFullscreen)));
    try {
      const saved = window.localStorage.getItem("aquila-rueda-tz");
      if (saved) {
        setTimeZone(saved);
        return;
      }
    } catch {
      // localStorage puede no estar disponible (modo privado, etc.); seguimos sin persistir.
    }
    try {
      const auto = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (auto) setTimeZone(auto);
    } catch {
      // si el navegador no la expone, se queda en UTC
    }
  }, []);

  const listo = epoch !== null;
  const enDirecto = listo && simDays === 0 && !playing && !llegando;

  // En directo, el reloj avanza solo.
  useEffect(() => {
    if (!enDirecto) return;
    const id = window.setInterval(() => setEpoch(Date.now()), 20000);
    return () => window.clearInterval(id);
  }, [enDirecto]);

  const detenerLlegada = () => {
    const l = llegada.current;
    if (!l.activa) return;
    l.activa = false;
    cancelAnimationFrame(l.raf);
    setLlegando(false);
  };

  // La primera vez que el instrumento entra en pantalla, el cielo recorre las dos últimas semanas hasta hoy.
  useEffect(() => {
    const el = escenaRef.current;
    const l = llegada.current;
    if (!listo || !el || l.hecha || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        if (l.hecha || !entries.some((e) => e.isIntersecting)) return;
        l.hecha = true;
        io.disconnect();
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const desde = -14;
        const dura = 2200;
        let t0: number | null = null;
        l.activa = true;
        setLlegando(true);
        setSimDays(desde);
        const paso = (ts: number) => {
          if (!l.activa) return;
          if (t0 === null) t0 = ts;
          const p = Math.min(1, (ts - t0) / dura);
          setSimDays(p >= 1 ? 0 : desde * Math.pow(1 - p, 3));
          if (p < 1) {
            l.raf = requestAnimationFrame(paso);
          } else {
            l.activa = false;
            setLlegando(false);
          }
        };
        l.raf = requestAnimationFrame(paso);
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [listo]);

  useEffect(() => {
    const l = llegada.current;
    return () => {
      l.activa = false;
      cancelAnimationFrame(l.raf);
    };
  }, []);

  // El tiempo acelerado.
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last: number | null = null;
    const tick = (now: number) => {
      if (last != null) {
        const dt = Math.min(0.25, (now - last) / 1000);
        setSimDays((d) => Math.max(-LIMITE, Math.min(LIMITE, d + dt * speed)));
      }
      last = now;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed]);

  useEffect(() => {
    if (playing && simDays >= LIMITE) setPlaying(false);
  }, [playing, simDays]);

  useEffect(() => {
    const onChange = () => {
      const fsEl = document.fullscreenElement || (document as any).webkitFullscreenElement;
      setIsFullscreen(fsEl === containerRef.current);
    };
    document.addEventListener("fullscreenchange", onChange);
    document.addEventListener("webkitfullscreenchange", onChange as EventListener);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      document.removeEventListener("webkitfullscreenchange", onChange as EventListener);
    };
  }, []);

  const toggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      const fsEl = document.fullscreenElement || (document as any).webkitFullscreenElement;
      if (fsEl) {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if ((document as any).webkitExitFullscreen) (document as any).webkitExitFullscreen();
      } else {
        if (el.requestFullscreen) await el.requestFullscreen();
        else if ((el as any).webkitRequestFullscreen) (el as any).webkitRequestFullscreen();
      }
    } catch {
      // El navegador puede negar la pantalla completa; no rompemos la experiencia por ello.
    }
  };

  const zones = useMemo(() => {
    let list: string[] = CURATED_ZONES;
    try {
      const all = (Intl as any).supportedValuesOf?.("timeZone") as string[] | undefined;
      if (all && all.length) list = Array.from(new Set(["UTC", ...all]));
    } catch {
      // el navegador no soporta supportedValuesOf; usamos la lista reducida
    }
    if (!list.includes(timeZone)) list = [timeZone, ...list];
    return [...list].sort();
  }, [timeZone]);

  const handleTimeZoneChange = (tz: string) => {
    setTimeZone(tz);
    try {
      window.localStorage.setItem("aquila-rueda-tz", tz);
    } catch {
      // sin persistencia si no hay localStorage
    }
  };

  const fmt = useMemo(() => {
    const opts: Intl.DateTimeFormatOptions = { weekday: "short", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" };
    try {
      return {
        fecha: new Intl.DateTimeFormat("es-ES", { ...opts, timeZone }),
        offset: new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "shortOffset" }),
      };
    } catch {
      // una zona guardada que este navegador no conoce
      return { fecha: new Intl.DateTimeFormat("es-ES", { ...opts, timeZone: "UTC" }), offset: null };
    }
  }, [timeZone]);

  const opciones = useMemo(
    () =>
      zones.map((z) => (
        <option key={z} value={z}>
          {zoneLabel(z)}
        </option>
      )),
    [zones],
  );

  const ms = epoch === null ? null : epoch + simDays * DIA;
  const chart = useMemo(() => (ms === null ? null : chartAt(new Date(ms))), [ms]);

  const clases = `orbita ${fuenteMono.variable} ${fuenteTexto.variable} ${fuenteTitulo.variable}`;

  if (ms === null || chart === null) {
    return (
      <div ref={containerRef} className={clases}>
        <p className="orbita-rotulo" style={{ margin: 0 }}>
          Calculando el cielo…
        </p>
        <div className="orbita-escena" />
      </div>
    );
  }

  // ── Fecha y modo ──
  const date = new Date(ms);
  const partes: Record<string, string> = {};
  for (const p of fmt.fecha.formatToParts(date)) partes[p.type] = p.value.replace(".", "");
  const fecha = `${partes.weekday} ${partes.day} ${partes.month} ${partes.year}`;
  const hora = `${partes.hour}:${partes.minute}`;
  let offsetLabel = "UTC";
  try {
    offsetLabel = fmt.offset?.formatToParts(date).find((p) => p.type === "timeZoneName")?.value ?? "UTC";
  } catch {
    // se queda en UTC
  }
  const modo = llegando ? "Sincronizando" : enDirecto ? "En directo" : `Simulación · ${desfase(simDays)}`;

  // ── Astros ──
  const cuerpos = new Map(chart.bodies.map((b) => [b.id as string, b]));
  const lonDe = (id: string) => cuerpos.get(id)?.longitude ?? NaN;

  // La estela se apoya en una rejilla de medio día que se guarda, para no recalcularla en cada fotograma.
  const enRejilla = (k: number) => {
    const cache = rejilla.current;
    let fila = cache.get(k);
    if (!fila) {
      if (cache.size > 6000) cache.clear();
      const d = new Date(k * MEDIO_DIA);
      fila = ASTROS.map((a) => bodyLongitude(a.id, d));
      cache.set(k, fila);
    }
    return fila;
  };
  const kf = ms / MEDIO_DIA;
  const k0 = Math.floor(kf);

  const sunLon = lonDe("sun");
  const moonLon = lonDe("moon");
  const elongacion = (((moonLon - sunLon) % 360) + 360) % 360;
  const iluminada = Math.round(((1 - Math.cos((elongacion * Math.PI) / 180)) / 2) * 100);
  const fase = faseLunar(elongacion);
  const lunaD = moonPhasePath(9, elongacion / 360);

  const astros = ASTROS.flatMap((a, i) => {
    const b = cuerpos.get(a.id);
    if (!b || Number.isNaN(b.longitude)) return [];
    const r = radio(i);
    const [x, y] = xy(b.longitude, r);
    // estela: de hace diez días a ahora, en tres tramos que se van apagando hacia atrás
    const a0 = enRejilla(k0 - TRAMOS)[i];
    const a1 = enRejilla(k0 - TRAMOS + 1)[i];
    const lons = [a0 + angleDiff(a1, a0) * (kf - k0)];
    for (let k = k0 - TRAMOS + 1; k <= k0; k++) lons.push(enRejilla(k)[i]);
    lons.push(b.longitude);
    const estela = lons.some(Number.isNaN) ? null : [trazo(lons.slice(0, 9), r), trazo(lons.slice(8, 16), r), trazo(lons.slice(15), r)];
    // el glifo se coloca un poco por delante del astro, a lo largo de su propio anillo
    const ang = ((180 + b.longitude) * Math.PI) / 180;
    return [{ ...a, i, b, x, y, estela, dx: -Math.sin(ang), dy: -Math.cos(ang), glyph: g(BODY_LABELS[a.id].glyph), pos: posicion(b.longitude) }];
  });

  const elegido = astros.find((a) => a.id === sel) ?? astros[0];
  const lonSel = elegido.b.longitude;
  const [vx, vy] = xy(lonSel, R_ZODIACO_INT);
  const s0 = Math.floor(lonSel / 30) * 30;
  const [ax, ay] = xy(s0, R_ZODIACO_INT);
  const [bx, by] = xy(s0, R_ZODIACO_EXT);
  const [cx, cy] = xy(s0 + 30, R_ZODIACO_EXT);
  const [dx, dy] = xy(s0 + 30, R_ZODIACO_INT);
  const sector = `M${f1(ax)} ${f1(ay)}L${f1(bx)} ${f1(by)}A${R_ZODIACO_EXT} ${R_ZODIACO_EXT} 0 0 0 ${f1(cx)} ${f1(cy)}L${f1(dx)} ${f1(dy)}A${R_ZODIACO_INT} ${R_ZODIACO_INT} 0 0 1 ${f1(ax)} ${f1(ay)}Z`;

  const aspectos = chart.aspects.flatMap((asp) => {
    if (asp.a !== elegido.id && asp.b !== elegido.id) return [];
    const otro = astros.find((a) => a.id === (asp.a === elegido.id ? asp.b : asp.a));
    if (!otro) return [];
    const info = ASPECT_LABELS[asp.type];
    return [{ otro, info, color: COLOR_ASPECTO[info.nature], orb: asp.orb, applying: asp.applying, sextil: asp.type === "sextile" }];
  });

  const v = elegido.b.speed;
  const esLuminar = elegido.id === "sun" || elegido.id === "moon";
  const estado = esLuminar ? velocidad(v) : elegido.id === "meanLilith" ? `Apogeo lunar medio · ${velocidad(v)}` : `${elegido.b.retrograde ? "Retrógrado" : "Directo"} · ${velocidad(v)}`;

  const paso = SPEEDS.find((s) => s.value === speed) ?? SPEEDS[3];
  const mover = (dias: number) => {
    detenerLlegada();
    setPlaying(false);
    setSimDays((d) => Math.max(-LIMITE, Math.min(LIMITE, d + dias)));
  };

  return (
    <div ref={containerRef} className={clases} data-pantalla={isFullscreen ? "completa" : undefined}>
      <div className="orbita-marco">
        <div className="orbita-col">
          <div className="orbita-cabecera orbita-rotulo">
            <p className="orbita-estado">
              <span className="orbita-latido" data-modo={enDirecto ? "directo" : "sim"} aria-hidden="true" />
              <span className="orbita-claro">{modo}</span>
              <span aria-hidden="true">/</span>
              <span>{fecha}</span>
              <span aria-hidden="true">/</span>
              <span>
                {hora} {offsetLabel}
              </span>
            </p>
            <span className="orbita-luna">
              <svg viewBox="-10 -10 20 20" aria-hidden="true">
                <circle r={9} fill="none" stroke="#e9eef7" strokeOpacity={0.4} />
                <path d={lunaD} fill="#e9eef7" />
              </svg>
              <span>
                {fase} · {iluminada} %
              </span>
            </span>
          </div>

          <div ref={escenaRef} className="orbita-escena" role="group" aria-label="El cielo visto desde la Tierra: cada astro en su anillo y en su grado del zodiaco">
            <svg viewBox="0 0 600 600" aria-hidden="true">
              <circle className="orbita-giro" cx={C} cy={C} r={295} fill="none" stroke="#ffc56b" strokeWidth={1.5} strokeDasharray="1 11" strokeOpacity={0.6} />
              <circle cx={C} cy={C} r={R_ZODIACO_EXT} fill="none" stroke="#e9eef7" strokeOpacity={0.38} />
              <circle cx={C} cy={C} r={R_ZODIACO_INT} fill="none" stroke="#e9eef7" strokeOpacity={0.2} />
              <path d={DIVISIONES} fill="none" stroke="#e9eef7" strokeOpacity={0.3} />
              <path d={MARCAS} fill="none" stroke="#e9eef7" strokeOpacity={0.22} />
              <path d="M42 300H264M336 300H558M300 42V264M300 336V558" fill="none" stroke="#e9eef7" strokeOpacity={0.06} />
              <g className="wheel-glyph" fill="#9aa4b6" fontSize={14} textAnchor="middle" dominantBaseline="central">
                {SIGNOS.map((s) => (
                  <text key={s.glyph} x={f1(s.p[0])} y={f1(s.p[1])}>
                    {g(s.glyph)}
                  </text>
                ))}
              </g>
              <g fill="none">
                {ASTROS.map((a, i) =>
                  a.id === "sun" ? (
                    <circle key={a.id} cx={C} cy={C} r={radio(i)} stroke="#ffc56b" strokeOpacity={0.4} strokeDasharray="2 5" />
                  ) : (
                    <circle key={a.id} cx={C} cy={C} r={radio(i)} stroke="#e9eef7" strokeOpacity={0.11} />
                  ),
                )}
              </g>
              <path d={sector} fill="#ffc56b" fillOpacity={0.16} />
              <line x1={C} y1={C} x2={f1(vx)} y2={f1(vy)} stroke="#ffc56b" strokeDasharray="3 5" strokeOpacity={0.85} />
              <g fill="none" strokeLinecap="round">
                {aspectos.map((asp) => (
                  <line
                    key={asp.otro.id}
                    x1={f1(elegido.x)}
                    y1={f1(elegido.y)}
                    x2={f1(asp.otro.x)}
                    y2={f1(asp.otro.y)}
                    stroke={asp.color}
                    strokeWidth={asp.orb < 2 ? 1.6 : 1}
                    strokeOpacity={asp.orb < 2 ? 0.9 : 0.55}
                    strokeDasharray={asp.sextil ? "5 4" : undefined}
                  />
                ))}
              </g>
              <g fill="none" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                {astros.map(
                  (a) =>
                    a.estela && (
                      <g key={a.id} stroke={a.color}>
                        <path d={a.estela[0]} strokeOpacity={0.14} />
                        <path d={a.estela[1]} strokeOpacity={0.3} />
                        <path d={a.estela[2]} strokeOpacity={0.55} />
                      </g>
                    ),
                )}
              </g>
              <circle cx={C} cy={C} r={9} fill="none" stroke="#6f9bff" strokeOpacity={0.6} />
              <circle cx={C} cy={C} r={3.4} fill="#6f9bff" />
            </svg>
            {astros.map((a) => (
              <button
                key={a.id}
                type="button"
                className="orbita-astro"
                style={{ left: `${(a.x / 6).toFixed(2)}%`, top: `${(a.y / 6).toFixed(2)}%`, "--c": a.color, "--t": a.talla, "--dx": a.dx.toFixed(3), "--dy": a.dy.toFixed(3) } as CSSProperties}
                onClick={() => setSel(a.id)}
                aria-pressed={a.id === elegido.id}
                aria-label={`${a.name}, ${a.pos}${a.id === "moon" ? `, ${fase.toLowerCase()}` : ""}${a.b.retrograde ? ", retrógrado" : ""}`}
              >
                {a.id === "moon" ? (
                  <svg className="orbita-punto" viewBox="-10 -10 20 20" aria-hidden="true">
                    <circle r={9.5} fill="#05070c" />
                    <path d={lunaD} fill="#e9eef7" />
                    <circle r={9} fill="none" stroke="#e9eef7" strokeOpacity={0.7} />
                  </svg>
                ) : (
                  <span className="orbita-punto" data-hueco={a.hueco ? "" : undefined} />
                )}
                <span className="orbita-glifo glyph-font" aria-hidden="true">
                  {a.glyph}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="orbita-col">
          <div className="orbita-astros" role="group" aria-label="Elegir un astro">
            {astros.map((a) => (
              <button key={a.id} type="button" className="orbita-chip glyph-font" style={{ "--c": a.color } as CSSProperties} onClick={() => setSel(a.id)} aria-pressed={a.id === elegido.id} aria-label={`${a.name}${a.b.retrograde ? ", retrógrado" : ""}`}>
                {a.glyph}
                {a.b.retrograde && (
                  <span className="orbita-chip-retro" aria-hidden="true">
                    R
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="orbita-tiempo">
            <button
              type="button"
              className="orbita-play"
              onClick={() => {
                detenerLlegada();
                setPlaying((p) => !p);
              }}
              aria-label={playing ? "Pausar" : "Acelerar el tiempo"}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d={playing ? "M4 2.5H7V13.5H4ZM9 2.5H12V13.5H9Z" : "M4 2.5L13 8L4 13.5Z"} fill="currentColor" />
              </svg>
            </button>
            <input
              type="range"
              min={-LIMITE}
              max={LIMITE}
              step={0.02083333}
              value={simDays}
              onChange={(e) => {
                detenerLlegada();
                setPlaying(false);
                setSimDays(parseFloat(e.target.value));
              }}
              aria-label="Mover el tiempo, hasta cinco años atrás o adelante"
            />
            <button
              type="button"
              className="orbita-ahora"
              data-vivo={enDirecto ? "true" : "false"}
              onClick={() => {
                detenerLlegada();
                setPlaying(false);
                setSimDays(0);
                setEpoch(Date.now());
              }}
            >
              Ahora
            </button>
          </div>

          <div className="orbita-pasos orbita-rotulo">
            <button type="button" className="orbita-paso" onClick={() => mover(-speed)} aria-label={`Retroceder ${paso.largo}`}>
              − {paso.label}
            </button>
            <span className="orbita-claro">{enDirecto || llegando ? "Ahora" : desfase(simDays)}</span>
            <button type="button" className="orbita-paso" onClick={() => mover(speed)} aria-label={`Avanzar ${paso.largo}`}>
              + {paso.label}
            </button>
          </div>

          <div className="orbita-velocidades orbita-rotulo">
            <span id="orbita-vel-rotulo">Cada segundo</span>
            <div role="group" aria-labelledby="orbita-vel-rotulo">
              {SPEEDS.map((s) => (
                <button key={s.label} type="button" className="orbita-vel" aria-pressed={speed === s.value} onClick={() => setSpeed(s.value)} aria-label={`${s.largo} por segundo`}>
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="orbita-ficha" style={{ "--c": elegido.color } as CSSProperties}>
            <div className="orbita-ficha-cab">
              <span className="orbita-ficha-glifo glyph-font" aria-hidden="true">
                {elegido.glyph}
              </span>
              <div className="orbita-ficha-nombre">
                <h3>{elegido.name}</h3>
                <p>{elegido.clave}</p>
              </div>
              <div className="orbita-ficha-dato">
                <span className="orbita-pos">{elegido.pos}</span>
                <span className="orbita-rotulo" data-retro={elegido.b.retrograde ? "" : undefined}>
                  {estado}
                </span>
              </div>
            </div>
            <div className="orbita-aspectos">
              <p className="orbita-rotulo">Aspectos</p>
              {aspectos.length === 0 ? (
                <p className="orbita-sin">Sin aspectos mayores con los demás astros en este momento.</p>
              ) : (
                <ul>
                  {aspectos.map((asp) => (
                    <li key={asp.otro.id}>
                      <span className="glyph-font" style={{ color: asp.color }} aria-hidden="true">
                        {g(asp.info.glyph)}
                      </span>
                      <span>
                        {asp.info.name} con {asp.otro.name}
                      </span>
                      <span className="orbita-orbe">
                        {formatOrb(asp.orb)}
                        {asp.applying === true ? " · se forma" : asp.applying === false ? " · se separa" : ""}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="orbita-ajustes orbita-rotulo">
            <label htmlFor="aquila-tz-select">
              <span>Zona horaria</span>
              <select id="aquila-tz-select" value={timeZone} onChange={(e) => handleTimeZoneChange(e.target.value)}>
                {opciones}
              </select>
            </label>
            {canFullscreen && (
              <button type="button" className="orbita-paso" onClick={toggleFullscreen}>
                {isFullscreen ? "Cerrar" : "Pantalla completa"}
              </button>
            )}
          </div>

          <p className="orbita-nota">La Tierra está en el centro. Cada astro ocupa su anillo, en el grado del zodiaco donde se ve desde aquí, y su estela marca los últimos diez días. Toca un astro para ver su posición y sus aspectos.</p>
        </div>
      </div>
    </div>
  );
}
