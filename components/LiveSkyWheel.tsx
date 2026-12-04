"use client";

import { IBM_Plex_Mono, IBM_Plex_Sans, Unbounded } from "next/font/google";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { moonPhasePath } from "@/components/ChartWheel";
import { angleDiff, computeChart } from "@/lib/engine";
import { ASPECT_LABELS, BODY_LABELS, SIGN_ELEMENT, SIGN_GLYPHS, SIGN_NAMES, degMin, formatOrb, g } from "@/lib/engine/labels";
import type { BodyId, Chart } from "@/lib/engine/types";

/**
 * La rueda del cielo en directo: una rueda zodiacal como la de la carta natal (anillo de signos,
 * cada astro en su grado y las líneas de aspectos en el centro), dentro de un panel que se maneja
 * como un instrumento. Se recalcula en el navegador de quien la mira, con el mismo motor que
 * /carta y sin llamadas al servidor mientras se mueve el tiempo.
 * Sin casas (dependen del lugar de cada visitante). Incluye Quirón y Lilith media.
 * Al tocar un astro se ven su posición, su velocidad y sus aspectos de ese momento.
 * La zona horaria solo cambia cómo se escribe la fecha (el instante calculado es el mismo);
 * cada visitante elige la suya y se recuerda en su navegador.
 */

// Tipografías propias del panel. No se precargan: el navegador las pide al abrir el desplegable.
const fuenteMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-orbita-mono", display: "swap", preload: false });
const fuenteTexto = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400"], variable: "--font-orbita-texto", display: "swap", preload: false });
const fuenteTitulo = Unbounded({ subsets: ["latin"], weight: ["400"], variable: "--font-orbita-titulo", display: "swap", preload: false });

type Astro = {
  id: BodyId;
  name: string;
  color: string;
  /** Palabras clave que acompañan al nombre en la ficha. */
  clave: string;
};

const ASTROS: Astro[] = [
  { id: "sun", name: "Sol", color: "#ffc56b", clave: "Identidad y vitalidad" },
  { id: "moon", name: "Luna", color: "#e9eef7", clave: "Emoción y necesidades" },
  { id: "mercury", name: "Mercurio", color: "#b9c2cf", clave: "Mente y palabra" },
  { id: "venus", name: "Venus", color: "#f3d9b0", clave: "Afecto y valor" },
  { id: "mars", name: "Marte", color: "#ff6b57", clave: "Impulso y deseo" },
  { id: "jupiter", name: "Júpiter", color: "#e0b48a", clave: "Expansión y sentido" },
  { id: "saturn", name: "Saturno", color: "#d8c27a", clave: "Límite y madurez" },
  { id: "uranus", name: "Urano", color: "#7fe3e0", clave: "Cambio y ruptura" },
  { id: "neptune", name: "Neptuno", color: "#6f9bff", clave: "Sueño y disolución" },
  { id: "pluto", name: "Plutón", color: "#c79bd8", clave: "Transformación profunda" },
  { id: "chiron", name: "Quirón", color: "#8fd9a8", clave: "Herida y aprendizaje" },
  { id: "meanLilith", name: "Lilith", color: "#b9a2e8", clave: "Lo indómito y lo negado" },
];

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
/** Cinco años hacia atrás y hacia delante. */
const LIMITE = 1825;

// Geometría de la rueda (unidades del viewBox, 600 × 600), con las mismas partes que la de la carta natal.
const C = 300;
const R_EXT = 290; // borde exterior del anillo de signos
const R_INT = 248; // borde interior del anillo de signos
const R_GLIFO = 217; // glifo del astro
const R_GRADO = 190; // grado del astro
const R_RETRO = 172; // marca de retrógrado
const R_ASPECTOS = 160; // círculo de aspectos
const R_CENTRO = 36; // centro
/** Grados mínimos entre dos glifos, para que no se pisen. */
const SEPARACION = 8.5;

/** 0° de Aries a la izquierda; el zodiaco avanza en sentido antihorario, como en la rueda de la carta. */
function xy(lon: number, r: number): [number, number] {
  const a = ((180 + lon) * Math.PI) / 180;
  return [C + r * Math.cos(a), C - r * Math.sin(a)];
}
const f1 = (v: number) => v.toFixed(1);

/** Fuego, tierra, aire y agua: un tinte muy leve en el anillo de signos. */
const TINTE_ELEMENTO = ["rgba(255, 107, 87, 0.11)", "rgba(216, 194, 122, 0.09)", "rgba(127, 227, 224, 0.08)", "rgba(111, 155, 255, 0.12)"];

const SIGNOS = SIGN_GLYPHS.map((glyph, i) => {
  const [x1, y1] = xy(i * 30, R_EXT);
  const [x2, y2] = xy(i * 30 + 30, R_EXT);
  const [x3, y3] = xy(i * 30 + 30, R_INT);
  const [x4, y4] = xy(i * 30, R_INT);
  return {
    glyph,
    d: `M${f1(x1)} ${f1(y1)}A${R_EXT} ${R_EXT} 0 0 0 ${f1(x2)} ${f1(y2)}L${f1(x3)} ${f1(y3)}A${R_INT} ${R_INT} 0 0 1 ${f1(x4)} ${f1(y4)}Z`,
    tinte: TINTE_ELEMENTO[SIGN_ELEMENT[i]],
    p: xy(i * 30 + 15, (R_EXT + R_INT) / 2),
  };
});

// Marcas de grados: una por grado, más largas cada 5° y cada 10°.
const marca = (lon: number, largo: number) => {
  const [x1, y1] = xy(lon, R_INT);
  const [x2, y2] = xy(lon, R_INT - largo);
  return `M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}`;
};
const GRADOS = Array.from({ length: 360 }, (_, lon) => lon);
const MARCAS_1 = GRADOS.filter((lon) => lon % 5 !== 0).map((lon) => marca(lon, 3)).join("");
const MARCAS_5 = GRADOS.filter((lon) => lon % 5 === 0 && lon % 10 !== 0).map((lon) => marca(lon, 5.5)).join("");
const MARCAS_10 = GRADOS.filter((lon) => lon % 10 === 0).map((lon) => marca(lon, 8)).join("");

/** Separa los glifos que caen demasiado juntos (igual que en la rueda de la carta). Devuelve dónde dibujar cada uno. */
function separar(items: { id: string; lon: number }[]) {
  const placed = [...items].sort((a, b) => a.lon - b.lon).map((b) => ({ id: b.id, display: b.lon }));
  for (let pass = 0; pass < 20 && placed.length > 1; pass++) {
    let moved = false;
    for (let i = 0; i < placed.length; i++) {
      const a = placed[i];
      const b = placed[(i + 1) % placed.length];
      let gap = b.display - a.display;
      if (i === placed.length - 1) gap += 360;
      if (gap < SEPARACION) {
        const push = (SEPARACION - gap) / 2;
        a.display -= push;
        b.display += push;
        moved = true;
      }
    }
    if (!moved) break;
  }
  return new Map(placed.map((p) => [p.id, p.display]));
}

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

const signoDe = (lon: number) => Math.floor((((lon % 360) + 360) % 360) / 30);
const posicion = (lon: number) => {
  const dm = degMin(lon);
  return `${dm.d}°${dm.m}′ ${SIGN_NAMES[signoDe(lon)]}`;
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

  // La primera vez que la rueda entra en pantalla, el cielo recorre las dos últimas semanas hasta hoy.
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
  const visibles = ASTROS.flatMap((a) => {
    const b = cuerpos.get(a.id);
    return b && !Number.isNaN(b.longitude) ? [{ ...a, b }] : [];
  });
  const sitio = separar(visibles.map((a) => ({ id: a.id, lon: a.b.longitude })));
  const astros = visibles.map((a) => {
    const lon = a.b.longitude;
    const donde = sitio.get(a.id) ?? lon;
    return {
      ...a,
      lon,
      glifo: xy(donde, R_GLIFO),
      grado: xy(donde, R_GRADO),
      retro: xy(donde, R_RETRO),
      borde: xy(lon, R_INT),
      muesca: xy(lon, R_INT - 11),
      punto: xy(lon, R_ASPECTOS),
      dm: degMin(lon),
      glyph: g(BODY_LABELS[a.id].glyph),
      pos: posicion(lon),
    };
  });
  const porId = new Map(astros.map((a) => [a.id as string, a]));
  const elegido = porId.get(sel) ?? astros[0];

  // ── Luna ──
  const elongacion = ((((porId.get("moon")?.lon ?? 0) - (porId.get("sun")?.lon ?? 0)) % 360) + 360) % 360;
  const iluminada = Math.round(((1 - Math.cos((elongacion * Math.PI) / 180)) / 2) * 100);
  const fase = faseLunar(elongacion);

  // ── Aspectos: todos en el centro de la rueda (los del astro elegido, resaltados) y la lista de la ficha ──
  const lineas = chart.aspects
    .flatMap((asp) => {
      const p = porId.get(asp.a);
      const q = porId.get(asp.b);
      if (!p || !q || asp.type === "conjunction") return [];
      const mio = p.id === elegido.id || q.id === elegido.id;
      return [{ key: `${asp.a}-${asp.b}`, p: p.punto, q: q.punto, color: COLOR_ASPECTO[ASPECT_LABELS[asp.type].nature], cerrado: asp.orb < 2, sextil: asp.type === "sextile", mio }];
    })
    .sort((a, b) => Number(a.mio) - Number(b.mio));
  const aspectos = chart.aspects.flatMap((asp) => {
    if (asp.a !== elegido.id && asp.b !== elegido.id) return [];
    const otro = porId.get(asp.a === elegido.id ? asp.b : asp.a);
    if (!otro) return [];
    const info = ASPECT_LABELS[asp.type];
    return [{ otro, info, color: COLOR_ASPECTO[info.nature], orb: asp.orb, applying: asp.applying }];
  });

  const v = elegido.b.speed;
  const esLuminar = elegido.id === "sun" || elegido.id === "moon";
  const estado = esLuminar ? velocidad(v) : elegido.id === "meanLilith" ? `Apogeo lunar medio · ${velocidad(v)}` : `${elegido.b.retrograde ? "Retrógrado" : "Directo"} · ${velocidad(v)}`;
  const signoElegido = signoDe(elegido.lon);
  const [ox, oy] = xy(elegido.lon, R_CENTRO);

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
                <path d={moonPhasePath(9, elongacion / 360)} fill="#e9eef7" />
              </svg>
              <span>
                {fase} · {iluminada} %
              </span>
            </span>
          </div>

          <div ref={escenaRef} className="orbita-escena" role="group" aria-label="Rueda zodiacal: cada astro en el grado del signo donde está">
            <svg viewBox="0 0 600 600" aria-hidden="true">
              <circle className="orbita-giro" cx={C} cy={C} r={296.5} fill="none" stroke="#ffc56b" strokeWidth={1.2} strokeDasharray="1 11" strokeOpacity={0.55} />

              {/* Anillo de signos */}
              {SIGNOS.map((s, i) => (
                <path key={s.glyph} d={s.d} fill={i === signoElegido ? "rgba(255, 197, 107, 0.2)" : s.tinte} stroke="#e9eef7" strokeWidth={0.8} strokeOpacity={0.3} />
              ))}
              <g className="wheel-glyph" fontSize={21} textAnchor="middle" dominantBaseline="central">
                {SIGNOS.map((s, i) => (
                  <text key={s.glyph} x={f1(s.p[0])} y={f1(s.p[1])} fill={i === signoElegido ? "#ffc56b" : "#c3cbd9"}>
                    {g(s.glyph)}
                  </text>
                ))}
              </g>
              <g fill="none" stroke="#e9eef7">
                <path d={MARCAS_1} strokeWidth={0.5} strokeOpacity={0.45} />
                <path d={MARCAS_5} strokeWidth={0.8} strokeOpacity={0.6} />
                <path d={MARCAS_10} strokeWidth={0.8} strokeOpacity={0.75} />
                <circle cx={C} cy={C} r={R_EXT} strokeWidth={1.6} strokeOpacity={0.6} />
                <circle cx={C} cy={C} r={R_INT} strokeOpacity={0.5} />
              </g>

              {/* Círculo de aspectos */}
              <circle cx={C} cy={C} r={R_ASPECTOS} fill="rgba(5, 7, 12, 0.55)" stroke="#e9eef7" strokeWidth={0.8} strokeOpacity={0.35} />
              <g fill="none" strokeLinecap="round">
                {lineas.map((l) => (
                  <line
                    key={l.key}
                    x1={f1(l.p[0])}
                    y1={f1(l.p[1])}
                    x2={f1(l.q[0])}
                    y2={f1(l.q[1])}
                    stroke={l.color}
                    strokeWidth={l.mio ? (l.cerrado ? 2 : 1.4) : 1}
                    strokeOpacity={l.mio ? 0.95 : l.cerrado ? 0.4 : 0.24}
                    strokeDasharray={l.sextil ? "5 4" : undefined}
                  />
                ))}
              </g>
              <line x1={f1(ox)} y1={f1(oy)} x2={f1(elegido.punto[0])} y2={f1(elegido.punto[1])} stroke="#ffc56b" strokeDasharray="3 5" strokeOpacity={0.8} />
              <circle cx={C} cy={C} r={R_CENTRO} fill="#05070c" stroke="#e9eef7" strokeWidth={0.8} strokeOpacity={0.35} />
              <circle cx={C} cy={C} r={8} fill="none" stroke="#6f9bff" strokeOpacity={0.6} />
              <circle cx={C} cy={C} r={3} fill="#6f9bff" />

              {/* Astros */}
              {astros.map((a) => {
                const on = a.id === elegido.id;
                return (
                  <g key={a.id}>
                    <line x1={f1(a.borde[0])} y1={f1(a.borde[1])} x2={f1(a.muesca[0])} y2={f1(a.muesca[1])} stroke="#ffc56b" strokeWidth={on ? 2.4 : 1.5} />
                    <line x1={f1(a.muesca[0])} y1={f1(a.muesca[1])} x2={f1(a.glifo[0])} y2={f1(a.glifo[1])} stroke="#e9eef7" strokeWidth={0.6} strokeOpacity={0.45} />
                    <circle cx={f1(a.punto[0])} cy={f1(a.punto[1])} r={on ? 3.4 : 2.3} fill={a.color} />
                    <circle cx={f1(a.glifo[0])} cy={f1(a.glifo[1])} r={14.5} fill="#05070c" />
                    {on && (
                      <>
                        <circle cx={f1(a.glifo[0])} cy={f1(a.glifo[1])} r={21} fill="rgba(255, 197, 107, 0.12)" />
                        <circle cx={f1(a.glifo[0])} cy={f1(a.glifo[1])} r={16.5} fill="#05070c" stroke="#ffc56b" strokeWidth={1.4} />
                      </>
                    )}
                    {a.id === "moon" ? (
                      <g transform={`translate(${f1(a.glifo[0])} ${f1(a.glifo[1])})`}>
                        <path d={moonPhasePath(8.5, elongacion / 360)} fill="#e9eef7" />
                        <circle r={8.5} fill="none" stroke="#e9eef7" strokeOpacity={0.8} />
                      </g>
                    ) : (
                      <text className="wheel-glyph" x={f1(a.glifo[0])} y={f1(a.glifo[1])} fontSize={a.id === "sun" ? 24 : 22} fill={a.color} textAnchor="middle" dominantBaseline="central">
                        {a.glyph}
                      </text>
                    )}
                    <text className="orbita-cifra" x={f1(a.grado[0])} y={f1(a.grado[1])} fontSize={14} fill={on ? "#ffc56b" : "#e9eef7"} textAnchor="middle" dominantBaseline="central">
                      {a.dm.d}
                      <tspan fontSize={9.5} dy={-5} fill="#9aa4b6">
                        {a.dm.m}
                      </tspan>
                    </text>
                    {a.b.retrograde && (
                      <text x={f1(a.retro[0])} y={f1(a.retro[1])} fontSize={11.5} fill="#ff8a7a" textAnchor="middle" dominantBaseline="central">
                        ℞
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
            {astros.map((a) => (
              <button
                key={a.id}
                type="button"
                className="orbita-astro"
                style={{ left: `${(a.glifo[0] / 6).toFixed(2)}%`, top: `${(a.glifo[1] / 6).toFixed(2)}%` }}
                onClick={() => setSel(a.id)}
                aria-pressed={a.id === elegido.id}
                aria-label={`${a.name}, ${a.pos}${a.id === "moon" ? `, ${fase.toLowerCase()}` : ""}${a.b.retrograde ? ", retrógrado" : ""}`}
              />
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
                    ℞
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

          <p className="orbita-nota">Cada astro está en el grado del signo donde se ve ahora desde la Tierra, y las líneas del centro son los aspectos entre ellos. Toca un astro para ver su posición y sus aspectos.</p>
        </div>
      </div>
    </div>
  );
}
