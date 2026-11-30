/**
 * Textos de la guía «Luna nueva en Sagitario» (9 de diciembre de 2026).
 * Formato de los párrafos: el de components/RichText.tsx (**negrita**, *cursiva*, listas con «- », «### »).
 * Todos los grados y las horas salen de herramientas/efemerides.py (horas de Madrid en los textos de la guía).
 */

/** Longitud eclíptica a partir del signo (0 = Aries … 11 = Piscis), los grados y los minutos. */
const lon = (signo: number, grados: number, minutos: number) => signo * 30 + grados + minutos / 60;

/** Dónde están los planetas en los momentos clave del ciclo. */
export const POSICIONES = {
  /** En la Luna nueva, 9/12 00:52 UTC. */
  luna: lon(8, 16, 57),
  sol: lon(8, 16, 57),
  mercurio: lon(8, 4, 4),
  venusLunaNueva: lon(7, 3, 13),
  marte: lon(5, 4, 43),
  jupiter: lon(4, 27, 0),
  saturno: lon(0, 7, 56),
  urano: lon(2, 3, 8),
  neptuno: lon(0, 1, 37),
  pluton: lon(10, 3, 44),
  /** Cuadratura exacta Venus–Plutón, 9/12 18:38 UTC. */
  venusCuadratura: lon(7, 3, 45),
  plutonCuadratura: lon(10, 3, 45),
  /** Estaciones de Júpiter: retrógrado el 13/12/2026, directo el 13/04/2027. */
  jupiterRetro: lon(4, 27, 1),
  jupiterDirecto: lon(4, 17, 0),
  /** Quirón se detiene directo el 6/1/2027. */
  quironDirecto: lon(0, 26, 16),
  /** Fases del ciclo. */
  cuartoCreciente: lon(11, 25, 17),
  lunaLlena: lon(3, 2, 14),
  cuartoMenguante: lon(6, 9, 5),
  lunaNuevaEnero: lon(9, 17, 18),
};

export const GRADO_LUNA_NUEVA = "16°57′ de Sagitario";

// ─────────────────────────────────────────────────────────────
// Qué pasa en el cielo

export const INTRO_CIELO =
  "La madrugada del 9 de diciembre, a las 01:52 (hora de Madrid), el Sol y la Luna se juntan a 16°57′ de Sagitario. Es una Luna nueva: la Luna pasa entre la Tierra y el Sol, nos da su cara sin luz y durante un par de noches no se ve. La astrología lee ese momento a oscuras como un comienzo: algo empieza, aunque todavía no se note.\n\n" +
  "Sagitario es, en la tradición, el signo del sentido. Pregunta hacia dónde vas, en qué crees y qué se te ha quedado pequeño. Su regente, Júpiter, está a 27°00′ de Leo, el signo que rige el Sol, mientras el Sol está en Sagitario, el signo que rige Júpiter. Cada uno ocupa la casa del otro: es lo que se llama una recepción mutua, y la tradición la lee como dos planetas que se prestan apoyo. Cuatro días después, el 13 de diciembre, Júpiter se detiene y empieza a retroceder hasta el 13 de abril. Este invierno, el sentido se busca más dentro que fuera.\n\n" +
  "La Luna nueva no forma aspectos cerrados con otros planetas: es una semilla limpia, que depende más de lo que tú le pongas que de lo que pase alrededor. Y alrededor pasan cosas. Esos mismos días, Mercurio, Marte y Urano forman una T-cuadrada, Venus cuadra con Plutón por tercera y última vez, y tres planetas lentos cambian de marcha en apenas tres días: Saturno vuelve a avanzar el 11, Neptuno el 12 y Júpiter se detiene el 13. Son días de cambio de ritmo. Esta Luna nueva no pide correr: pide elegir una dirección.";

// ─────────────────────────────────────────────────────────────
// Por ascendente: cómo se lleva cada ascendente con Sagitario y qué hace su regente en este ciclo

export type Regente = { nombre: string; longitud: number };

export const ASCENDENTES: { relacion: string; regentes: Regente[]; regente: string }[] = [
  {
    relacion:
      "Aries y Sagitario son signos de fuego y forman un trígono: esta Luna nueva te habla en tu idioma. Para un ascendente Aries, Sagitario suele caer en la zona de la carta que mira lejos: los estudios, los viajes, las ideas que dan sentido a lo que haces. El riesgo no es la falta de impulso, sino lanzarte hacia un horizonte nuevo sin preguntarte si es el tuyo.",
    regentes: [{ nombre: "Marte", longitud: POSICIONES.marte }],
    regente:
      "Marte, el planeta que rige tu ascendente, está en Virgo y ocupa el vértice de la T-cuadrada de esos días: Mercurio se opone a Urano y los dos forman cuadratura con él. Tu energía se va hacia el detalle y la organización, y puede sentirse dividida entre noticias y cambios de plan. Además, Marte va cada vez más despacio: el 10 de enero se detendrá para retroceder. Elige pocas tareas y termínalas.",
  },
  {
    relacion:
      "Entre Tauro y Sagitario hay un quincuncio: dos signos que no comparten elemento ni ritmo. Tauro quiere asentar y Sagitario quiere ir más allá, así que esta Luna nueva te pide un ajuste más que un salto. Para un ascendente Tauro, Sagitario suele caer en la zona de lo compartido: la intimidad, la confianza, el dinero que no es solo tuyo. Allí el sentido se busca en lo que entregas y en lo que te entregan.",
    regentes: [{ nombre: "Venus", longitud: POSICIONES.venusLunaNueva }],
    regente:
      "Venus, el planeta que rige tu ascendente, está en Escorpio, el signo opuesto al tuyo, y el mismo 9 de diciembre forma su tercera y última cuadratura con Plutón. Cierra una revisión de los vínculos y del deseo que empezó en septiembre, y el 15 de diciembre sale por fin de la sombra de su retrogradación. Lo que has aprendido sobre lo que quieres y lo que aceptas ya se puede usar.",
  },
  {
    relacion:
      "Sagitario es tu signo opuesto: esta Luna nueva ocurre justo enfrente de tu ascendente. Para un ascendente Géminis, Sagitario suele caer en la zona de la pareja, los socios y los acuerdos con quien tienes al lado, así que el comienzo llega a través de otra persona: alguien que te hace ver el mundo de otra manera o un acuerdo que pide ampliarse. Géminis tiene muchas preguntas; Sagitario busca la respuesta que dé sentido. El ciclo te invita a escuchar la del otro antes de rebatirla.",
    regentes: [{ nombre: "Mercurio", longitud: POSICIONES.mercurio }],
    regente:
      "Mercurio, el planeta que rige tu ascendente, está en Sagitario y es el protagonista del ruido de esos días: el 8 se opone a Urano y el 9 forma cuadratura con Marte. Noticias inesperadas, ideas de golpe, conversaciones que se calientan. Escribe lo que se te ocurra, pero deja pasar una noche antes de decidir o de responder.",
  },
  {
    relacion:
      "Entre Cáncer y Sagitario hay un quincuncio: Cáncer busca refugio y Sagitario, horizonte. No se entienden a la primera, y esta Luna nueva te pide un ajuste práctico. Para un ascendente Cáncer, Sagitario suele caer en la zona de la rutina, el trabajo diario y el cuidado del cuerpo. El sentido, aquí, no está lejos: está en cómo organizas los días.",
    regentes: [{ nombre: "la Luna", longitud: POSICIONES.luna }],
    regente:
      "La Luna rige tu ascendente, y esta vez es la protagonista: una Luna nueva es tu regente volviendo a empezar. Por eso el comienzo de ciclo te toca de cerca, aunque caiga lejos de tu primera casa. Y la Luna llena de este mismo ciclo, la madrugada del 24 de diciembre, será en Cáncer, tu propio signo: lo que siembres el 9 se verá con claridad en plenas fiestas.",
  },
  {
    relacion:
      "Leo y Sagitario son signos de fuego y forman un trígono: esta Luna nueva fluye contigo. Para un ascendente Leo, Sagitario suele caer en la zona de la alegría, la creatividad, el juego y el amor que se disfruta. Es un ciclo para recuperar algo que te ilusione sin necesitar que salga bien. Además, Júpiter, el regente de esta Luna nueva, recorre tu propio signo todo el invierno: lo que crezca estos meses tiene que ver con cómo te muestras y con lo que te atreves a ser.",
    regentes: [{ nombre: "el Sol", longitud: POSICIONES.sol }],
    regente:
      "El Sol, el planeta que rige tu ascendente, es la mitad de esta Luna nueva. Está en Sagitario, en recepción mutua con Júpiter, que está en Leo: tu regente y el regente de la Luna nueva se intercambian los signos, como dos aliados que se guardan la casa. Pocas veces un ciclo te ofrece tanto apoyo para empezar algo que sea solo tuyo.",
  },
  {
    relacion:
      "Sagitario forma una cuadratura con Virgo: dos signos mutables que buscan cosas distintas. Virgo quiere el detalle que funciona; Sagitario, la idea que lo explica todo. Para un ascendente Virgo, Sagitario suele caer en la zona del hogar, la familia y las raíces: esta Luna nueva te toca de lleno en el lugar al que vuelves. Lo que crees sobre tu casa, tu familia o de dónde vienes pide una revisión, y quizá un pequeño cambio en el espacio donde vives.",
    regentes: [{ nombre: "Mercurio", longitud: POSICIONES.mercurio }],
    regente:
      "Mercurio, el planeta que rige tu ascendente, está en Sagitario y en el centro del ruido de esos días: el 8 se opone a Urano y el 9 forma cuadratura con Marte, que está en Virgo, tu propio signo. Con tu regente y Marte en tensión, es fácil sentir que todo urge. No todo urge: elige lo que de verdad no puede esperar.",
  },
  {
    relacion:
      "Sagitario y Libra forman un sextil: el fuego y el aire se alimentan. Esta Luna nueva te abre una puerta sin forzarla. Para un ascendente Libra, Sagitario suele caer en la zona de la palabra, los hermanos, los vecinos y los trayectos cortos. Es un ciclo para decir algo de otra manera, aprender algo nuevo o cambiar lo que piensas sobre un asunto cotidiano. El sentido está cerca: en las conversaciones de cada día.",
    regentes: [{ nombre: "Venus", longitud: POSICIONES.venusLunaNueva }],
    regente:
      "Venus, el planeta que rige tu ascendente, está en Escorpio y el 9 de diciembre forma su tercera y última cuadratura con Plutón. Cierra una revisión de los vínculos y de lo que vales que empezó en septiembre, y el 15 de diciembre sale de la sombra de su retrogradación. Después de meses de mirar atrás, puedes volver a decidir con lo que sabes.",
  },
  {
    relacion:
      "Sagitario es el signo que sigue al tuyo, y entre los dos hay un semisextil: una relación de vecinos, discreta. Para un ascendente Escorpio, Sagitario suele caer en la zona de los recursos: el dinero, lo que sabes hacer, lo que valoras de ti. Escorpio va a fondo; Sagitario quiere que eso sirva para algo más grande. Es un ciclo para preguntarte en qué inviertes tu energía y si te lleva hacia donde quieres ir.",
    regentes: [
      { nombre: "Marte", longitud: POSICIONES.marte },
      { nombre: "Plutón", longitud: POSICIONES.pluton },
    ],
    regente:
      "Marte, tu regente tradicional, está en Virgo, en el vértice de la T-cuadrada con Mercurio y Urano: la energía se reparte entre tareas y cambios de plan, y el 10 de enero Marte se detendrá para retroceder. Plutón, tu regente moderno, recibe el 9 de diciembre la tercera y última cuadratura de Venus: termina una revisión profunda de lo que deseas y de lo que intentas controlar.",
  },
  {
    relacion:
      "La Luna nueva ocurre en tu propio signo: el comienzo es contigo. Para un ascendente Sagitario, esta Luna suele caer en la zona del cuerpo, la imagen y la manera de estar en el mundo. Es tu año nuevo personal en pequeño: un buen momento para revisar cómo te presentas, qué cuentas de ti y qué historia sobre ti ya no te representa.",
    regentes: [{ nombre: "Júpiter", longitud: POSICIONES.jupiter }],
    regente:
      "Júpiter, el planeta que rige tu ascendente, es también el regente de esta Luna nueva, así que todo el ciclo gira en torno a ti. Está en Leo, en recepción mutua con el Sol, y el 13 de diciembre se detiene para retroceder hasta el 13 de abril. Para ti es un invierno de crecer hacia dentro: menos expansión hacia fuera y más claridad sobre qué quieres ampliar de verdad.",
  },
  {
    relacion:
      "Sagitario es el signo que precede al tuyo, y entre los dos hay un semisextil: un vecino que te habla desde detrás. Para un ascendente Capricornio, Sagitario suele caer en la zona de lo que no se ve: el descanso, el silencio, lo que se mueve por dentro. Es un comienzo silencioso, más de soltar que de hacer. Capricornio quiere construir; esta Luna nueva te pide antes despejar el terreno.",
    regentes: [{ nombre: "Saturno", longitud: POSICIONES.saturno }],
    regente:
      "Saturno, el planeta que rige tu ascendente, se detiene el 11 de diciembre a 7°56′ de Aries y vuelve a avanzar después de casi cinco meses de retroceso: lo que llevas revisando desde finales de julio empieza a moverse otra vez. Que tu regente arranque justo después de una Luna nueva en la zona del silencio sugiere un orden: primero cerrar, después construir.",
  },
  {
    relacion:
      "Sagitario y Acuario forman un sextil: el fuego y el aire se avivan. Para un ascendente Acuario, Sagitario suele caer en la zona de las amistades, los grupos y los proyectos de futuro. Es un ciclo para sumarte a algo, o para darte cuenta de qué grupo ya no comparte tu dirección. El sentido, aquí, se construye con otros.",
    regentes: [
      { nombre: "Saturno", longitud: POSICIONES.saturno },
      { nombre: "Urano", longitud: POSICIONES.urano },
    ],
    regente:
      "Saturno, tu regente tradicional, se detiene el 11 de diciembre en Aries y vuelve a avanzar tras casi cinco meses: lo que llevas revisando desde julio empieza a moverse. Urano, tu regente moderno, recibe el 8 de diciembre la oposición de Mercurio: una idea, una noticia o un cambio de planes puede llegar de golpe. Anótalo; no hace falta decidirlo esa misma tarde.",
  },
  {
    relacion:
      "Sagitario forma una cuadratura con Piscis: dos signos mutables que en la tradición comparten regente, Júpiter, y que buscan el sentido por caminos distintos. Piscis lo intuye; Sagitario lo persigue. Para un ascendente Piscis, Sagitario suele caer en la zona de la vocación y el lugar en el mundo: esta Luna nueva te toca de lleno en la dirección que quieres darle a tu trabajo.",
    regentes: [
      { nombre: "Júpiter", longitud: POSICIONES.jupiter },
      { nombre: "Neptuno", longitud: POSICIONES.neptuno },
    ],
    regente:
      "Júpiter, tu regente tradicional, rige también esta Luna nueva, y el 13 de diciembre se detiene para retroceder hasta abril: la dirección que elijas ahora madura despacio. Neptuno, tu regente moderno, vuelve a avanzar el 12 de diciembre a 1°37′ de Aries tras cinco meses de retroceso: lo que estaba borroso empieza a tomar forma.",
  },
];

// ─────────────────────────────────────────────────────────────
// Por casa: dónde cae la Luna nueva y qué trae

export type Casa = {
  tema: string;
  luna: string;
  creencia: string;
  preguntas: [string, string, string];
  gesto: string;
  /** Júpiter retrógrado en esta casa (diciembre-abril). */
  jupiter: string;
};

export const CASAS: Casa[] = [
  {
    tema: "la identidad, el cuerpo y la manera de estar",
    luna:
      "La Luna nueva siembra en tu casa I, la del cuerpo, la imagen y la manera de entrar en cualquier lugar. Cuando una Luna nueva cae aquí, el ciclo empieza contigo: no con un proyecto ni con otra persona, sino con la forma en que te plantas en el mundo.\n\n" +
      "Sagitario pide amplitud. En esta casa se nota como ganas de moverte, de cambiar de aires o de mostrarte de otra manera, y también como impaciencia con lo que te encoge. Es un buen momento para revisar la historia que cuentas sobre ti: qué parte sigue siendo verdad y qué parte repites por costumbre.",
    creencia: "«Yo soy así y no voy a cambiar».",
    preguntas: ["¿Qué versión de ti se te ha quedado pequeña?", "¿Qué harías distinto si nadie esperara nada de ti?", "¿Dónde te encoges para caber?"],
    gesto: "Cambia una cosa pequeña y visible (una costumbre, un recorrido, la forma de empezar el día) que te recuerde cada mañana que el ciclo ha empezado.",
    jupiter:
      "Júpiter retrocede en tu casa I: este invierno revisas cómo creces tú, no tus circunstancias. Es buen tiempo para cuidar el cuerpo sin exigencias y para dejar de prometer más de lo que puedes sostener.",
  },
  {
    tema: "los recursos, el dinero y lo que valoras de ti",
    luna:
      "La Luna nueva siembra en tu casa II, la de los recursos: el dinero, el tiempo, lo que sabes hacer y lo que crees que vales. Aquí el sentido se vuelve muy concreto: ¿en qué inviertes tu energía, y te acerca a lo que quieres?\n\n" +
      "Sagitario en esta casa amplía la idea de riqueza. Puede traer ganas de aprender algo que aumente tu valor, de cambiar tu relación con el dinero o de dejar de gastar, en euros o en horas, en lo que no te importa. Más que de grandes movimientos, es un ciclo para sembrar una costumbre que te dé más suelo.",
    creencia: "«Lo que yo hago no vale tanto».",
    preguntas: ["¿Qué sabes hacer que todavía no valoras?", "¿En qué gastas energía que no te devuelve nada?", "¿Qué tendría que pasar para que sintieras que tienes suficiente?"],
    gesto: "Haz una lista de lo que te sostiene (dinero, tiempo, habilidades, personas) y elige una sola cosa a la que dedicar más atención estas cuatro semanas.",
    jupiter:
      "Júpiter retrocede en tu casa II: este invierno revisas lo que valoras y lo que te das. Es un tiempo para ordenar recursos y preguntarte si lo que acumulas te sirve, más que para ampliar.",
  },
  {
    tema: "la palabra, el entorno cercano y la manera de pensar",
    luna:
      "La Luna nueva siembra en tu casa III, la de la palabra, los hermanos, los vecinos, los trayectos cortos y la manera de aprender. En la carta natural esta es la casa de Géminis, el signo opuesto a Sagitario, y esa tensión trae algo valioso: ampliar la mirada sin salir de tu barrio.\n\n" +
      "Es un ciclo para escribir, estudiar algo breve, retomar una conversación pendiente o cambiar la forma en que te hablas por dentro. Los pensamientos repetidos también son creencias. Esta Luna nueva te pide escuchar lo que te dices cada día y decidir si quieres seguir diciéndotelo.",
    creencia: "«Para qué decirlo, si no va a cambiar nada».",
    preguntas: ["¿Qué conversación llevas tiempo aplazando?", "¿Qué frase te repites por dentro que ya no es verdad?", "¿Qué te gustaría aprender si tuvieras tiempo?"],
    gesto: "Empieza un cuaderno de este ciclo: una línea al día sobre lo que piensas y lo que crees. En cuatro semanas verás qué ideas se repiten.",
    jupiter:
      "Júpiter retrocede en tu casa III: este invierno revisas cómo piensas y cómo te comunicas. Es buen momento para releer, reescribir y retomar estudios o conversaciones que dejaste a medias.",
  },
  {
    tema: "el hogar, la familia y las raíces",
    luna:
      "La Luna nueva siembra en tu casa IV, la del hogar, la familia y la memoria. Es uno de los cuatro ángulos de la carta, así que esta Luna nueva te toca de lleno: el comienzo ocurre en el lugar al que vuelves.\n\n" +
      "Sagitario en esta casa pregunta por las creencias que aprendiste en casa: sobre el amor, el trabajo, el dinero o lo que se puede pedir. Algunas te sostienen; otras te dejaron en herencia un mundo pequeño. Es un ciclo para revisar de dónde vienes sin juzgarlo, y quizá para cambiar algo en tu espacio: abrir una ventana, mover un mueble, hacer sitio.",
    creencia: "«En mi familia siempre ha sido así».",
    preguntas: ["¿Qué idea heredada sigue decidiendo por ti?", "¿Qué necesita tu casa para sentirse tuya?", "¿A qué lugar vuelves cuando necesitas sentido?"],
    gesto: "Haz sitio en casa para algo nuevo: despeja un rincón y deja en él un objeto que represente lo que quieres empezar.",
    jupiter:
      "Júpiter retrocede en tu casa IV: este invierno revisas tus raíces y tu hogar. Puede ser un tiempo de volver a la familia, de cuidar la casa o de entender mejor de dónde vienes.",
  },
  {
    tema: "la alegría, la creatividad y el amor que se disfruta",
    luna:
      "La Luna nueva siembra en tu casa V, la del juego, la creatividad, el placer y el amor que se elige. Sagitario y esta casa se entienden bien: los dos piden vivir con ganas.\n\n" +
      "Es un ciclo para recuperar algo que te ilusione sin necesitar que salga bien: un proyecto creativo, una afición abandonada, una forma de disfrutar que habías dejado para cuando tuvieras tiempo. En el amor, pide más aventura y menos rutina. A veces la creencia que frena es sencilla: que divertirse es perder el tiempo.",
    creencia: "«Primero las obligaciones; el disfrute, cuando sobre tiempo».",
    preguntas: ["¿Qué te hacía ilusión y has dejado de hacer?", "¿Dónde has convertido el placer en una obligación más?", "¿Qué crearías si no tuviera que ser bueno?"],
    gesto: "Reserva un rato cada semana del ciclo para algo que hagas solo porque te gusta, y no lo canceles.",
    jupiter:
      "Júpiter retrocede en tu casa V: este invierno revisas lo que te da alegría. Es buen tiempo para retomar proyectos creativos antiguos y para distinguir lo que disfrutas de verdad de lo que haces por costumbre.",
  },
  {
    tema: "la rutina, el trabajo diario y el cuidado",
    luna:
      "La Luna nueva siembra en tu casa VI, la del trabajo cotidiano, los hábitos y el cuidado del cuerpo. Sagitario no es un signo de rutinas, y por eso aquí trae algo útil: la pregunta de para qué haces lo que haces cada día.\n\n" +
      "Es un ciclo para cambiar un hábito, reorganizar tu jornada o buscar sentido en tareas que hoy solo pesan. Si el trabajo diario te ha ido estrechando la vida, esta Luna nueva te pide ampliar un poco el margen: no con un gran cambio, sino con una rutina mejor elegida.",
    creencia: "«Si paro, no estoy haciendo lo suficiente».",
    preguntas: ["¿Qué hábito te quita más de lo que te da?", "¿Qué parte de tu día tiene sentido y cuál solo se repite?", "¿Cómo cuidas tu cuerpo cuando nadie te lo pide?"],
    gesto: "Elige un solo hábito para estas cuatro semanas (acostarte antes, caminar, cocinar, ordenar la mesa) y apunta cada día que lo cumplas.",
    jupiter:
      "Júpiter retrocede en tu casa VI: este invierno revisas tu rutina y tu forma de trabajar. Es un tiempo para hacer menos y mejor, y para escuchar lo que el cuerpo lleva tiempo pidiendo.",
  },
  {
    tema: "la pareja, los socios y los acuerdos",
    luna:
      "La Luna nueva siembra en tu casa VII, la de la pareja, los socios y las personas que tienes enfrente. Es uno de los cuatro ángulos de la carta, así que te toca de lleno: el comienzo llega a través de otra persona.\n\n" +
      "Sagitario pide libertad y verdad en los vínculos. Puede traer a alguien que te amplíe la mirada, una conversación sobre hacia dónde va una relación o un acuerdo que necesita más aire. También es buen momento para revisar lo que crees sobre el amor: si querer es aguantar, si pedir es molestar, si una pareja tiene que parecerse a la que viste en casa.",
    creencia: "«Querer es aguantar».",
    preguntas: ["¿Hacia dónde va esta relación, y es la dirección que quieres?", "¿Qué esperas de la otra persona que todavía no le has dicho?", "¿Qué vínculo te hace crecer y cuál te encoge?"],
    gesto: "Habla con alguien cercano (pareja, socio o amistad) sobre un plan común para los próximos meses: un viaje, un proyecto, una costumbre compartida.",
    jupiter:
      "Júpiter retrocede en tu casa VII: este invierno revisas tus acuerdos y tus vínculos de pareja. Es un tiempo para ver si tus relaciones te amplían o te reducen, y para renegociar más que para empezar de cero.",
  },
  {
    tema: "la intimidad, la confianza y lo compartido",
    luna:
      "La Luna nueva siembra en tu casa VIII, la de la intimidad, la confianza, los bienes compartidos y lo que no se dice. Sagitario quiere verdad, y en esta casa la verdad pesa.\n\n" +
      "Es un ciclo para revisar qué das y qué recibes en lo más íntimo: en una relación, en una deuda emocional o económica, en un compromiso que ya no se sostiene. También es buen momento para soltar una creencia sobre el control: que si te abres, pierdes. Esta Luna nueva no pide exponerlo todo; pide decir una verdad que lleva tiempo esperando.",
    creencia: "«Si me abro, me harán daño».",
    preguntas: ["¿Qué compartes sin querer compartirlo?", "¿Qué verdad lleva tiempo esperando a que la digas?", "¿En quién confías de verdad, y por qué?"],
    gesto: "Escribe una carta que no hace falta enviar sobre algo que necesitas soltar, y guárdala hasta la Luna llena del 24 de diciembre.",
    jupiter:
      "Júpiter retrocede en tu casa VIII: este invierno revisas lo que compartes y lo que debes, en sentido literal y emocional. Es buen tiempo para ordenar papeles, cerrar asuntos pendientes y entender qué te une de verdad a otras personas.",
  },
  {
    tema: "las creencias, los viajes y el sentido",
    luna:
      "La Luna nueva siembra en tu casa IX, la de las creencias, los viajes largos, los estudios y la búsqueda de sentido. Es la casa que la tradición asocia a Sagitario, así que este ciclo te queda muy cerca: lo que esta Luna nueva propone a todo el mundo, a ti te lo propone dos veces.\n\n" +
      "Es buen momento para empezar a estudiar algo, planear un viaje, acercarte a una filosofía o revisar tus ideas sobre la vida. La pregunta de fondo es qué crees de verdad y qué heredaste sin mirarlo. Ampliar la mirada no siempre exige irse lejos: a veces basta con leer o escuchar a alguien que piensa distinto.",
    creencia: "«Ya es tarde para aprender eso».",
    preguntas: ["¿Qué idea sobre la vida ya no te sirve?", "¿Qué te gustaría aprender, y qué te frena?", "¿Qué viaje, por fuera o por dentro, llevas tiempo aplazando?"],
    gesto: "Elige un libro, un curso o un destino y da estas semanas el primer paso concreto: conseguirlo, apuntarte o mirar fechas.",
    jupiter:
      "Júpiter retrocede en tu casa IX, la suya por tradición: este invierno revisas tus creencias desde dentro. Es buen momento para estudiar, releer, planear viajes con calma y comprobar qué ideas siguen siendo tuyas.",
  },
  {
    tema: "la vocación, el trabajo y el lugar en el mundo",
    luna:
      "La Luna nueva siembra en tu casa X, la de la vocación, la imagen pública y la dirección de tu vida. Es el ángulo más alto de la carta, así que te toca de lleno: el comienzo tiene que ver con lo que quieres construir y con el lugar que quieres ocupar.\n\n" +
      "Sagitario en esta casa pide un trabajo con sentido. Puede traer ganas de cambiar de rumbo, de formarte, de asumir un papel más visible o de alinear lo que haces con lo que crees. No hace falta decidirlo todo ahora: basta con elegir hacia dónde quieres ir y dar el primer paso.",
    creencia: "«El trabajo es para pagar las facturas, no para que tenga sentido».",
    preguntas: ["¿Qué dirección quieres darle a tu trabajo el año que viene?", "¿Qué haces por inercia que ya no se parece a ti?", "¿Por qué te gustaría que te conocieran?"],
    gesto: "Escribe en una frase hacia dónde quieres llevar tu trabajo y haz estas semanas una sola cosa que te acerque: un correo, una conversación, una solicitud.",
    jupiter:
      "Júpiter retrocede en tu casa X: este invierno revisas tu vocación y tu dirección. Es un tiempo para preparar más que para lanzar, y para comprobar si lo que persigues sigue siendo lo que quieres.",
  },
  {
    tema: "las amistades, los grupos y los proyectos de futuro",
    luna:
      "La Luna nueva siembra en tu casa XI, la de las amistades, los grupos y los proyectos de futuro. Sagitario aquí pregunta con quién quieres ir hacia donde vas.\n\n" +
      "Es un ciclo para sumarte a algo (un grupo, una causa, un proyecto compartido) o para darte cuenta de qué compañías ya no comparten tu dirección. También es buen momento para soñar en grande y escribir lo que deseas para el año que viene. Lo que siembres aquí crece en compañía.",
    creencia: "«Si quiero algo bien hecho, lo tengo que hacer yo».",
    preguntas: ["¿Qué amistades te acercan a quien quieres ser?", "¿Qué grupo sigues frecuentando por inercia?", "¿Qué deseo para el año que viene no le has contado a nadie?"],
    gesto: "Escribe tres deseos para el año que viene y comparte uno con alguien que pueda acompañarte.",
    jupiter:
      "Júpiter retrocede en tu casa XI: este invierno revisas tus amistades y tus planes de futuro. Es un tiempo para reencontrarte con personas que dejaste de ver y para ajustar los proyectos a lo que de verdad quieres.",
  },
  {
    tema: "lo que no se ve, el descanso y los finales",
    luna:
      "La Luna nueva siembra en tu casa XII, la de lo que no se ve: el descanso, el silencio, la vida interior y los finales. Es una siembra silenciosa. Sagitario quiere salir, pero aquí el horizonte está dentro.\n\n" +
      "Es un ciclo más de soltar que de hacer: cerrar algo que terminó por dentro, descansar de verdad, escribir, meditar o, sencillamente, pasar más tiempo a solas. Las creencias que se revisan aquí son las más antiguas, las que ni siquiera sabes que tienes. Lo que sueltes ahora deja sitio a lo que empieza en enero.",
    creencia: "«Tengo que poder con todo».",
    preguntas: ["¿Qué terminó por dentro y sigue abierto por fuera?", "¿Qué necesitas soltar sin anunciarlo?", "¿Cuándo fue la última vez que descansaste de verdad?"],
    gesto: "Regálate un rato de silencio cada semana del ciclo, sin pantallas, y anota lo que aparezca.",
    jupiter:
      "Júpiter retrocede en tu casa XII: este invierno el crecimiento es interior. Es buen tiempo para el silencio, el descanso y la ayuda que no se ve, y para cerrar etapas sin prisa.",
  },
];

// ─────────────────────────────────────────────────────────────
// Júpiter, el regente

export const JUPITER_INTRO =
  "Júpiter rige Sagitario: en la tradición, es el planeta que lleva adelante lo que esta Luna nueva siembra. El 9 de diciembre está a 27°00′ de Leo. El 13 se detiene a 27°01′ y empieza a retroceder hasta 17°00′ de Leo, donde vuelve a ir directo el 13 de abril de 2027. Un retrógrado no es un castigo ni un presagio: desde la Tierra, Júpiter parece ir marcha atrás y vuelve a pasar por los mismos grados, y la astrología lee ese regreso como un tiempo de revisión.";

export const JUPITER_ABRIL =
  "Hay un detalle que cierra el círculo. El 13 de abril Júpiter vuelve a avanzar a 17°00′ de Leo, a solo tres minutos de arco del trígono exacto con el grado de esta Luna nueva (16°57′ de Sagitario). Es un dato geométrico; la lectura astrológica es que lo que siembres ahora recibe en primavera el empuje de su regente.";

/** Tu Júpiter natal, según su signo. */
export const JUPITER_SIGNOS = [
  "Tu Júpiter en Aries crece cuando se atreve: encuentras sentido empezando cosas y abriendo camino. Tu confianza es de acción. Esta Luna nueva te pide preguntarte no solo qué quieres empezar, sino qué quieres sostener cuando pase el primer impulso.",
  "Tu Júpiter en Tauro crece despacio y con los pies en la tierra: encuentras sentido en lo que se puede tocar, disfrutar y conservar. Tu confianza nace de la constancia. Este ciclo te invita a ampliar sin perder suelo: un paso más allá de lo conocido, pero un paso que puedas sostener.",
  "Tu Júpiter en Géminis, el signo opuesto a Sagitario, crece con preguntas: encuentras sentido aprendiendo, conversando y uniendo ideas. Esta Luna nueva te pone delante un reto que conoces: pasar de las muchas preguntas a una respuesta que te oriente.",
  "Tu Júpiter en Cáncer, su signo de exaltación, crece cuidando: encuentras sentido en el hogar, en la familia elegida y en proteger lo que quieres. Tu confianza es emocional. Este ciclo te pregunta qué creencias aprendiste en casa y cuáles quieres transmitir.",
  "Tu Júpiter en Leo crece cuando se expresa: encuentras sentido creando, brillando y compartiendo lo que tienes. Este año Júpiter vuelve a recorrer Leo, así que estás en tu retorno de Júpiter, el cierre de un ciclo de unos doce años. Su retroceso de este invierno es una pausa para decidir qué quieres hacer crecer en el ciclo que empieza.",
  "Tu Júpiter en Virgo, su signo de exilio, crece en los detalles: encuentras sentido en lo útil, en el trabajo bien hecho y en servir. Virgo forma cuadratura con Sagitario, así que esta Luna nueva te pide algo que te cuesta: soltar un poco el detalle para ver el conjunto.",
  "Tu Júpiter en Libra crece en compañía: encuentras sentido en la justicia, la belleza y los vínculos equilibrados. Tu confianza pasa por los demás. Este ciclo te pregunta qué crees tú cuando no hay nadie con quien estar de acuerdo.",
  "Tu Júpiter en Escorpio crece a fondo: encuentras sentido en lo intenso, en lo oculto y en las transformaciones. No te bastan las respuestas fáciles. Esta Luna nueva te invita a que esa profundidad se abra al horizonte: que lo que has comprendido te lleve a algún sitio.",
  "Tu Júpiter en Sagitario está en su propio signo, y esta Luna nueva ocurre en él: es un comienzo que reconoces. Creces cuando exploras, enseñas, viajas o crees en algo. Si la Luna nueva cae cerca del grado de tu Júpiter, lo verás más abajo, en «Lo que toca tu carta».",
  "Tu Júpiter en Capricornio, su signo de caída, crece con estructura: encuentras sentido en las metas a largo plazo y en lo que se gana con esfuerzo. La siguiente Luna nueva, el 7 de enero, será en Capricornio: este ciclo de Sagitario te prepara el terreno para concretar.",
  "Tu Júpiter en Acuario crece en lo colectivo: encuentras sentido en las ideas nuevas, la amistad y lo que mejora la vida de muchos. Acuario forma sextil con Sagitario, así que esta Luna nueva te resulta afín: te pide pasar de la idea al primer paso.",
  "Tu Júpiter en Piscis, uno de sus signos por tradición, crece en lo invisible: encuentras sentido en la compasión, la imaginación y lo espiritual. Sagitario y Piscis comparten regente, así que este ciclo te habla en un idioma conocido, aunque en otro tono: más camino y menos sueño.",
];

export const JUPITER_NATAL_RETROGRADO =
  "Naciste con Júpiter retrógrado: tu manera de crecer va hacia dentro antes que hacia fuera, y las respuestas que buscas suelen estar en lo que ya has vivido. Este invierno, con Júpiter retrógrado en el cielo, el tránsito te resultará familiar.";

// ─────────────────────────────────────────────────────────────
// Los otros planetas de esos días

export const OTROS = {
  estaciones:
    "El 11 de diciembre Saturno se detiene a 7°56′ de Aries, y el 12 lo hace Neptuno, a 1°37′ de Aries. Los dos llevaban meses retrocediendo (Saturno desde el 26 de julio; Neptuno, desde el 7 de julio) y ahora vuelven a avanzar. Saturno es la estructura y el compromiso; Neptuno, la inspiración y lo que se disuelve.",
  saturno: "lo que estaba en revisión vuelve a avanzar, despacio y con más forma",
  neptuno: "lo que estaba borroso empieza a aclararse",
  neptunoNota: "Con Neptuno, de todos modos, conviene contrastar antes de dar algo por hecho.",
  tcuadrada:
    "El 8 de diciembre Mercurio se opone a Urano, y el 9 forma cuadratura con Marte: los tres dibujan una T-cuadrada con Marte en el vértice. Mercurio es la palabra; Urano, lo imprevisto; Marte, la acción. Son días de noticias inesperadas, cambios de plan y conversaciones que se calientan rápido.",
  tcuadradaCierre: "Son tránsitos de días: dan ruido, pero no cambian la semilla. Antes de responder en caliente, deja pasar una noche.",
  venusPluton:
    "El 9 de diciembre, a las 19:38, Venus forma cuadratura con Plutón por tercera y última vez (la primera fue el 15 de septiembre; la segunda, el 20 de octubre, con Venus retrógrado). Se cierra una revisión de los vínculos, del deseo y del control que venía de lejos. El 15 de diciembre, Venus sale de la sombra de su retrogradación: lo que aprendiste estos meses ya se puede usar.",
  quiron:
    "La noche del 9, la Luna recién nueva forma un trígono con Quirón y otro con Júpiter. El 18 el Sol hace lo mismo, y el 3 de enero Júpiter, ya retrógrado, forma un trígono exacto con Quirón, que el 6 vuelve a avanzar a 26°16′ de Aries. Quirón habla de la herida que enseña; el trígono, de un contacto que fluye.",
  quironCierre: "lo que duele ahí puede convertirse en parte del sentido que buscas.",
};

// ─────────────────────────────────────────────────────────────
// Contactos por grado

/** Puntos del cielo que se comparan con tu carta. Grados de herramientas/efemerides.py. */
export type PuntoCielo = { id: string; nombre: string; fecha: string; longitud: number; grado: string; matiz: string };

export const PUNTOS_CIELO: PuntoCielo[] = [
  {
    id: "luna-nueva",
    nombre: "la Luna nueva",
    fecha: "9 de diciembre",
    longitud: POSICIONES.luna,
    grado: "16°57′ de Sagitario",
    matiz: "Una Luna nueva sobre un punto de tu carta lo pone en el centro del ciclo: es ahí donde empieza algo.",
  },
  {
    id: "saturno-directo",
    nombre: "Saturno al detenerse directo",
    fecha: "11 de diciembre",
    longitud: POSICIONES.saturno,
    grado: "7°56′ de Aries",
    matiz: "Saturno, al detenerse, pesa sobre ese grado durante semanas: pide estructura, paciencia y compromisos realistas.",
  },
  {
    id: "neptuno-directo",
    nombre: "Neptuno al detenerse directo",
    fecha: "12 de diciembre",
    longitud: POSICIONES.neptuno,
    grado: "1°37′ de Aries",
    matiz: "Neptuno, al detenerse, difumina los contornos de ese punto: inspira, pero también confunde, así que conviene contrastar antes de decidir.",
  },
  {
    id: "jupiter-retro",
    nombre: "Júpiter al detenerse retrógrado",
    fecha: "13 de diciembre",
    longitud: POSICIONES.jupiterRetro,
    grado: "27°01′ de Leo",
    matiz: "Júpiter, al detenerse, se queda varios días casi quieto sobre ese grado y lo amplifica: lo que toca crece, para bien o hasta el exceso.",
  },
  {
    id: "luna-llena",
    nombre: "la Luna llena",
    fecha: "24 de diciembre",
    longitud: POSICIONES.lunaLlena,
    grado: "2°14′ de Cáncer",
    matiz: "La Luna llena del ciclo ilumina ese punto: lo que se ha ido gestando se ve con claridad, a veces a través de otras personas.",
  },
  {
    id: "quiron-directo",
    nombre: "Quirón al detenerse directo",
    fecha: "6 de enero",
    longitud: POSICIONES.quironDirecto,
    grado: "26°16′ de Aries",
    matiz: "Quirón, al detenerse, señala la herida que hay en ese punto, no para reabrirla, sino para entender qué te enseña.",
  },
  {
    id: "jupiter-directo",
    nombre: "Júpiter al detenerse directo",
    fecha: "13 de abril de 2027",
    longitud: POSICIONES.jupiterDirecto,
    grado: "17°00′ de Leo",
    matiz: "Cuando Júpiter vuelva a avanzar en abril, ese grado recibirá su empuje: lo revisado durante el invierno puede crecer.",
  },
];

/** Qué significa que el ciclo toque cada punto de tu carta. */
export const PUNTOS_PERSONALES: Record<string, { nombre: string; texto: string }> = {
  sun: { nombre: "Sol", texto: "En tu carta se toca la identidad: hacia dónde diriges tu energía y qué te da sentido a ti, no a los demás." },
  moon: { nombre: "Luna", texto: "En tu carta se tocan las emociones y las necesidades: lo que te da seguridad se mueve, y eso se nota en el ánimo." },
  mercury: { nombre: "Mercurio", texto: "En tu carta se tocan la mente y la palabra: lo que piensas sobre lo que crees. Ideas nuevas, conversaciones, decisiones." },
  venus: { nombre: "Venus", texto: "En tu carta se tocan lo que valoras y cómo quieres: tus gustos y tus vínculos entran en la conversación sobre el sentido." },
  mars: { nombre: "Marte", texto: "En tu carta se tocan el impulso y el deseo: lo que empujas y hacia dónde lo empujas." },
  jupiter: { nombre: "Júpiter", texto: "En tu carta se toca Júpiter, el planeta que rige esta Luna nueva: tu manera de crecer y de confiar pasa al centro del ciclo." },
  asc: { nombre: "Ascendente", texto: "En tu carta se toca la manera en que te presentas y cómo te reciben. Este contacto depende mucho de la hora de nacimiento: si no la tienes segura, tómalo como una pista, no como un dato." },
  mc: { nombre: "Medio Cielo", texto: "En tu carta se toca el Medio Cielo, la dirección pública de tu vida: la vocación y lo que quieres construir. Depende de la hora de nacimiento: si no la tienes segura, tómalo como una pista." },
};

export const ASPECTOS = {
  conjuncion: "en conjunción con",
  cuadratura: "en cuadratura con",
  oposicion: "en oposición a",
} as const;

export const ASPECTO_MATIZ = {
  conjuncion: "La conjunción es el contacto más intenso: el cielo cae encima de ese punto y lo activa de lleno.",
  cuadratura: "La cuadratura añade tensión: te empuja a moverte y a decidir.",
  oposicion: "La oposición se nota a través de los demás: lo ves reflejado en otras personas o en situaciones de fuera.",
} as const;

export const SIN_CONTACTOS =
  "Ningún punto personal de tu carta (Sol, Luna, Mercurio, Venus, Marte, Júpiter, ascendente y Medio Cielo) recibe un contacto exacto de los puntos clave de este ciclo. No significa que te pase de largo: lo vivirás sobre todo por las casas, que es lo que cuentan las secciones anteriores. A veces los ciclos más tranquilos son los que mejor dejan sembrar.";

// ─────────────────────────────────────────────────────────────
// El ciclo, fase a fase

export const FASES = {
  siembra: {
    titulo: "Del 9 al 17 de diciembre · La siembra",
    texto:
      "La Luna nueva abre el ciclo la madrugada del 9. En los días siguientes, tres planetas lentos cambian de marcha: Saturno vuelve a avanzar el 11, Neptuno el 12 y Júpiter, el regente de esta Luna nueva, se detiene el 13 para empezar a retroceder. Es la fase de elegir: una creencia que soltar, otra que probar y un gesto con el que empezar.\n\n**Qué mirar:** las ideas que llegan esos días, aunque parezcan pequeñas.\n\n**Qué cuidar:** las decisiones tomadas en pleno ruido de Mercurio, Marte y Urano; mejor anotarlas y esperar.",
  },
  impulso: {
    titulo: "Del 17 al 24 de diciembre · El primer impulso",
    texto:
      "El cuarto creciente llega el 17, a 25°17′ de Piscis: es el primer punto de tensión del ciclo, cuando lo que empezaste pide un esfuerzo. El 18 el Sol forma un trígono con Júpiter, ya retrógrado, y con Quirón: el regente responde a la lunación. El 21, a las 21:50, el Sol entra en Capricornio: es el solsticio de invierno, la noche más larga del año en el hemisferio norte.\n\n**Qué mirar:** qué obstáculo aparece cuando intentas avanzar, y qué te enseña.\n\n**Qué cuidar:** el desánimo de los primeros días: un comienzo pequeño no se nota enseguida.",
  },
  llena: {
    titulo: "Del 24 al 30 de diciembre · La Luna llena",
    texto:
      "La madrugada del 24, a las 02:28, llega la Luna llena a 2°14′ de Cáncer, con el Sol ya en Capricornio. Es el punto más luminoso del ciclo: lo que sembraste el 9 se ve, a veces a través de otras personas. Cae en plenas fiestas, con la casa y la familia en primer plano, que son justo los temas de Cáncer.\n\n**Qué mirar:** lo que se ha aclarado desde el 9 y lo que todavía no.\n\n**Qué cuidar:** las emociones a flor de piel en las reuniones; no todo lo que se siente esa semana hay que decirlo esa misma noche.",
  },
  cierre: {
    titulo: "Del 30 de diciembre al 7 de enero · El cierre",
    texto:
      "El cuarto menguante, el 30 a 9°05′ de Libra, abre la fase de recoger. El 3 de enero Júpiter, retrógrado, forma un trígono exacto con Quirón, y el 6 Quirón se detiene para volver a avanzar. El 7 de enero, a las 21:25, llega la siguiente Luna nueva, a 17°18′ de Capricornio: el ciclo del sentido da paso al de la estructura. Ya fuera de este ciclo, el 10 de enero, Marte se detiene para retroceder en Virgo.\n\n**Qué mirar:** qué de lo que empezaste quieres llevarte al año nuevo.\n\n**Qué cuidar:** los propósitos de año nuevo hechos por inercia; que salgan de lo que has visto estas semanas.",
  },
};

// ─────────────────────────────────────────────────────────────
// Fechas clave (horas de Madrid)

export const CALENDARIO: { fecha: string; texto: string }[] = [
  { fecha: "8 de diciembre", texto: "Mercurio en oposición a Urano (11:29): ideas y noticias que llegan de golpe." },
  {
    fecha: "9 de diciembre",
    texto: "Luna nueva a 16°57′ de Sagitario (01:52). Mercurio en cuadratura con Marte (14:40) y Venus en cuadratura con Plutón (19:38), la tercera y última. Por la noche, la Luna forma trígono con Quirón (21:19) y con Júpiter (22:06).",
  },
  { fecha: "11 de diciembre", texto: "Saturno se detiene directo a 7°56′ de Aries (00:31)." },
  { fecha: "12 de diciembre", texto: "Neptuno se detiene directo a 1°37′ de Aries (23:17)." },
  { fecha: "13 de diciembre", texto: "Júpiter, el regente de la Luna nueva, se detiene retrógrado a 27°01′ de Leo (01:57)." },
  { fecha: "15 de diciembre", texto: "Venus sale de la sombra de su retrogradación." },
  { fecha: "17 de diciembre", texto: "Cuarto creciente a 25°17′ de Piscis (06:42)." },
  { fecha: "18 de diciembre", texto: "El Sol en trígono con Quirón (09:45) y con Júpiter (22:21)." },
  { fecha: "21 de diciembre", texto: "El Sol entra en Capricornio (21:50): solsticio de invierno." },
  { fecha: "24 de diciembre", texto: "Luna llena a 2°14′ de Cáncer (02:28)." },
  { fecha: "30 de diciembre", texto: "Cuarto menguante a 9°05′ de Libra (19:59)." },
  { fecha: "3 de enero", texto: "Júpiter, retrógrado, en trígono exacto con Quirón (17:59)." },
  { fecha: "6 de enero", texto: "Quirón se detiene directo a 26°16′ de Aries (09:31)." },
  { fecha: "7 de enero", texto: "Luna nueva a 17°18′ de Capricornio (21:25): empieza el ciclo siguiente." },
  { fecha: "10 de enero", texto: "Marte se detiene retrógrado a 10°26′ de Virgo (13:59)." },
  { fecha: "13 de abril de 2027", texto: "Júpiter se detiene directo a 17°00′ de Leo (04:11), en trígono con el grado de esta Luna nueva." },
];

export const TEXTO_CIERRE =
  "Esta guía parte de tu ascendente, tus casas y los puntos clave del cielo de este ciclo. Es una lectura general: habla de tendencias, no de destinos. Tu carta natal completa dice mucho más: cómo conversan entre sí tus planetas, qué te pide Júpiter este invierno y cómo vives tú la búsqueda de sentido.";
