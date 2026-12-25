/** Spanish. An AI wrote this, and nobody who grew up with the language has read it yet. The parent and the child are both "tú", in words that fit a boy or a girl and are used in Spain and in America. */
import { PASSWORD_MIN } from "../core/limits";
import { any, stem, word } from "./match";
import type { Texts } from "./shape";

const SAVE = "Guardar para después", MINE = "Mis tarjetas", FAILED = "No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.";
const BEDROCK = "Cuando la IA está activa, tus palabras se envían a Amazon Bedrock para clasificarlas. No las guardamos.";
const BASIC = "Solo una revisión básica. La IA no está disponible ahora, así que solo buscamos ciertas palabras y se nos escaparán más cosas.";

export const lines: Texts["lines"] = {
  endGuestsRoom: "No sé cuándo se irán los invitados. Puedes despedirte e ir a tu habitación cuando quieras.",
  endRoom: "No sé cuándo terminará. Puedes ir a tu habitación cuando quieras.",
  endGuestsTell: "No sé cuándo se irán los invitados. Te lo diré en cuanto lo sepa.",
  endTell: "No sé cuándo terminará. Te lo diré en cuanto lo sepa.",
  noiseRoom: "Puede haber silencio o puede haber ruido. Si hay demasiado ruido para ti, puedes ir a tu habitación.",
  noiseOut: "Puede haber silencio o puede haber ruido. Si hay demasiado ruido para ti, dímelo o hazme una seña, y saldré contigo.",
  pain: "No sé si va a doler. Estaré a tu lado.",
  touch: "Puede que alguien quiera abrazarte o darte un beso. Puedes decir que no. Estaré a tu lado.",
  wait: "No sé cuánto tiempo vamos a esperar. Me quedaré contigo mientras esperamos.",
  back: "No sé a qué hora será el regreso. Te lo diré en cuanto lo sepa.",
  crowd: "Puede haber poca gente o mucha gente. Si hay demasiada gente para ti, dímelo o hazme una seña, y saldré contigo.",
  liking: "No sé qué les gustará a los demás ni qué querrán hacer. Puedes quedarte conmigo.",
  plan: "El plan es este: {plan}. Si el plan cambia, te lo diré.",
  room: "Puedes ir a tu habitación cuando quieras.",
  there: "Estaré contigo.",
  tell: "Si algo cambia, te lo diré.",
  out: "Si quieres salir, dímelo o hazme una seña, y saldré contigo.",
  askRoom: "¿Estará libre todo el tiempo la habitación de tu hijo o hija, y podrá ir allí en cualquier momento?",
  askThere: "¿Estarás al lado de tu hijo o hija todo el tiempo?",
  askTell: "¿Puedes avisar a tu hijo o hija en cuanto lo sepas, y en cuanto algo cambie?",
  askOut: "¿Puedes salir con tu hijo o hija en cuanto te lo pida?",
  dinner: "La cena es a la misma hora de todos los días.",
  bed: "Tu cama y tus juguetes siguen en su lugar.",
  hello: "No tienes que saludar.",
  noHugs: "Puedes decir que no a los abrazos.",
  feelings: "Está bien si no te gusta este cambio. Puedes decírmelo o mostrármelo.",
  notGoing: "Hay un lugar al que solemos ir. Esta vez no vamos a ir.",
  goAgain: "En cuanto sepa cuándo volveremos a ir, te lo diré.",
  newPlace: "Esta vez vamos a un lugar diferente. Puede que algunas cosas allí no sean iguales.",
  leaveWhen: "No sé exactamente cuándo nos iremos. Te lo diré en cuanto lo sepa.",
  visitors: "Viene gente a nuestra casa. Puede haber silencio o puede haber ruido.",
  helloWave: "Puedes decir hola, o saludar con la mano, o no hacer ninguna de las dos cosas.",
  away: "Una persona que sueles ver no estará esta vez.",
  newPerson: "Habrá una persona nueva. Puede que todavía no la conozcas.",
  noTalk: "No tienes que hablar con esa persona enseguida.",
  newTime: "Esta vez será en un momento distinto al de siempre.",
  timeAgain: "Si la hora vuelve a cambiar, te lo diré.",
  cancelled: "Teníamos un plan. Al final no se va a hacer.",
  notYou: "No es por algo que hayas hecho.",
  newPlan: "Si hacemos un plan nuevo, te lo diré.",
  hand: "Puedes darme la mano.",
  askedQuiet: "Le pedí a una de las personas invitadas que hablara en voz baja.",
  askedNoHug: "Le pedí a una de las personas invitadas que saludara sin abrazos ni besos.",
  askedLeaving: "Le pedí a una de las personas invitadas que nos avisara diez minutos antes de irse.",
  saidYes: "Dijo que sí.",
  saidTry: "Dijo que lo intentará.",
};
export const situations: Texts["situations"] = {
  NOT_GOING: "No ir a un lugar habitual", NEW_PLACE: "Ir a un lugar diferente", VISITORS: "Viene gente de visita", PERSON_AWAY: "Alguien no estará",
  NEW_PERSON: "Una persona nueva", TIME_MOVED: "Otra hora u otro día", CANCELLED: "Un plan que se cancela", APPOINTMENT: "Médico, dentista o corte de pelo",
};
export const requests: Texts["requests"] = {
  QUIET: "¿Podrías hablar en voz baja durante la visita?",
  NO_HUG: "¿Podrías saludar con la mano, sin abrazos ni besos?",
  TELL_LEAVING: "¿Podrías avisarnos diez minutos antes de irte?",
};

const PERSON = "maestr[oa]|profesora?|profe|seño|niñer[oa]|canguro|alumn[oa]|compañer[oa]|m[eé]dic[oa]|doctora?|dentista|conductora?|ch[oó]fer|cuidadora?|terapeuta|vecin[oa]|educadora?|monitora?|persona";
const COUNT = "\\p{Nd}|una(?!\\p{L})|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo";
export const words: Texts["words"] = {
  promise: "(?:(?:te|os|les) )?(?:lo )?(?:prometo|juro|aseguro|garantizo|prometemos|juramos|aseguramos|garantizamos)(?!\\p{L})(?: que(?!\\p{L}))?|te doy mi palabra(?: de)?(?: que(?!\\p{L}))?|(?:estoy|estamos) (?:segur|convencid)[oa]s? de que(?!\\p{L})|(?:s[eé]|creo|pienso|sabemos|creemos) que(?!\\p{L})|prometido|palabra de honor",
  join: "y|e|pero|luego|entonces|así que",
  kinds: [
    ["PAIN", stem("dol(?:er|or|ió)|duel|daño|lastim|pinch|inyecci|vacuna|aguja|sangre|(?:sentir\\p{L}*|sient\\p{L}*|not\\p{L}*) nada|arde(?:r|rá)?(?!\\p{L})")],
    ["TOUCH", stem("abraz|bes(?:o|os|ar|arte|ará|arán|ito|itos)(?!\\p{L})|toc(?:ar|arte|ará|arán)(?!\\p{L})|toque|pellizc|cosquill|(?:dar\\p{L}*|estrechar\\p{L}*) la mano|en brazos")],
    ["WAIT", stem("(?<!te )esper(?:a|as|ar|ará|arás|aremos|ando|es|emos)(?!\\p{L})|cola(?!\\p{L})|fila(?!\\p{L})|nos toca|(?:nuestro|tu) turno")],
    ["CROWD", stem("(?:much|poc|demasiad|tant)[ao]s? (?:gente|personas|niñ[oa]s|invitad[oa]s)|(?:no|hay|habrá|haber|sin|nada de) gente|gentío|multitud|abarrotad|llen[oa]s?(?!\\p{L})|vac[ií][oa]s?(?!\\p{L})")],
    ["NOISE", stem("ruid|silenci|(?:est\\p{L}*|ser\\p{L}*|muy|más|todo) tranquil|calma(?!\\p{L})|grit|chill|vo(?:z|ces)(?!\\p{L})|m[uú]sica|habl\\p{L}* (?:\\p{L}+ ){0,2}(?:baj(?:o|ito)|fuerte|alto|suave)|callad|susurr|volumen|petardo|cohetes|fuegos artificiales")],
    ["END", any(word("se vayan?|se marchen?|se van?(?! a (?!las? |ir|marchar|su |sus |casa|mediod|medianoch))|se (?:ir[aá]n?|marchan?|marchar[aá]n?)|ir(?:se|nos)|marchar(?:se|nos)|nos (?:vamos|iremos|marchamos|marcharemos)|sal(?:e|en|imos|ir|dr[aá]n?|dremos)|cierran?|cerrar[aá]?n?"), stem("(?:qued(?:an?|ar[aá]n?|arse)) (?:\\p{L}+ ){0,2}(?:solo|hasta|poco|mucho|una? (?:hora|rato|ratito))(?!\\p{L})|(?:solo|sólo|no) se qued(?:an?|ar[aá]n?)(?!\\p{L})|termin|acab|finaliz|dur(?:a|an|ar|ará|arán|aremos)(?!\\p{L})|tard(?:a|an|ar|ará|arán|aremos)(?!\\p{L})(?! en (?:volver|llegar|venir|regresar))|fin(?!\\p{L})(?! de semana)"))],
    ["RETURN", stem("vuel(?:v|ta)|volver|regres|estar[aá]n? (?:aqu[ií]|all[ií]|ah[ií]|en casa|de vuelta)")],
    ["LIKING", stem("gust(?:a|an|ar|ará|arán|arte)(?!\\p{L})|(?:tiene|tienen) (?:muchas )?ganas|encant|divert|diviert|amable|simp[aá]tic|cariños|pas\\p{L}* (?:\\p{L}+ )?bien|jug\\p{L}* contigo|port\\p{L}* bien|querr[aá]n?(?!\\p{L})|content|feliz|felices")],
    ["PLAN", stem("vien|vendr[aá]|venir|lleg|cita(?!\\p{L})|visit|previst|emp(?:ie|e)z|com(?:ie|e)nz|abr(?:e|en|ir[aá])(?!\\p{L})|recog")],
  ],
  self: /^(?:(?:mañana|hoy|esta (?:noche|tarde|mañana)|(?:después|antes) de[^,]{1,30}),? )?(?:no )?(?:(?:yo|nosotr[oa]s|me|nos|te|lo|la|les?) )*(?:voy|estoy|tengo|puedo|\p{L}+(?:ré|remos|amos|emos|imos))(?!\p{L})/iu,
  doubt: stem("quiz[aá]s?|tal vez|a lo mejor|puede que|puede ser|probablemente|seguramente|normalmente|en principio|espero|esperamos que|intentar|tratar[aá]n? de|(?:dijo|dijeron|ha dicho|dice) que|si todo va bien|(?<!no )pueden? (?:doler|haber|ser|tardar|durar|hacer)(?!\\p{L})|no sé|no estoy segur"),
  unsure: /no s[eé](?: (?:todavía|aún))?(?: (?:si|cu[aá]ndo|cu[aá]nto|qu[eé]|a qu[eé] hora)(?!\p{L}))?|no (?:estoy|estamos) segur[oa]s?(?: de)?(?: (?:que|si|cu[aá]ndo)(?!\p{L}))?|(?:espero|esperamos|creo)(?: que(?!\p{L}))?/iu,
  guests: stem("invitad|visitas?(?!\\p{L})|visitante"),
  love: "(?:(?:yo|mam[aá]|pap[aá]) )?te (?:quiero|quiere|amo|ama)(?: (?:mucho|muchísimo|siempre|un montón))?|(?:(?:estoy|estaré|me quedo|me quedaré) (?:siempre )?|siempre estaré )(?:contigo|a tu lado|cerca de ti)|estoy (?:muy )?orgullos[oa] de ti|no estoy (?:enfadad|enojad|molest)[oa] contigo",
  may: "(?:no tienes que|no hace falta|no es obligatorio|no est[aá]s obligad[oa] a) (?:saludar|decir (?:hola|adi[oó]s)|hablar|jugar|abrazar|besar|dar (?:un |una )?(?:abrazos?|besos?))(?: (?:a nadie|con nadie|a los invitados|con (?:ellos|ellas|él|ella)))?|(?:puedes|tienes derecho a) decir (?:que )?no(?: a (?:los |un )?(?:abrazos?|besos?))?(?: (?:y|o|ni) (?:a )?(?:los |un )?(?:abrazos?|besos?))?",
  changes: {
    NOT_GOING: stem("no (?:vamos|voy|vas|va|vais|iremos|ir[aá]s?) (?:a ir(?!\\p{L})|(?:hoy |mañana )?(?:al|a la|a los|a clase)(?!\\p{L}))|(?:no hay|no habrá|sin) (?:clases?|escuela|colegio|cole|guardería|club|piscina|natación|fútbol|terapia|entrenamiento)(?!\\p{L})|(?:escuela|colegio|cole|guardería|club) (?:\\p{L}+ )?cerrad|(?:me|te|nos) qued\\p{L}* en casa|quedar(?:me|te|nos) en casa"),
    NEW_PLACE: any(stem("(?<!no )(?:vamos|voy|vas|va|vais|iremos|ir[aá]s?|ir) (?:todos |todas |también |hoy |mañana )?(?:a casa de|(?:al|a la|a los|a las|a un|a una|a otr[oa]) (?!escuela|colegio|cole(?!\\p{L})|guarder|clase|casa(?!\\p{L})(?! de)|cama|baño|ducha|m[eé]dic|doctor|dentista|pediatra|oculista|oftalm|hospital|cl[ií]nica|peluquer|logopeda|terapia|trabajo|" + COUNT + ")|de viaje)"), stem("viaj(?:amos|aremos)|vacaciones|mudan?z|nos mudamos|hotel|avi[oó]n|aeropuerto|dorm\\p{L}* (?:en casa de|en un|fuera)|(?:nuev|otr|distint)[oa] (?:escuela|colegio|casa|clase|guardería|departamento|piso|apartamento|lugar|sitio)|(?:escuela|colegio|casa|clase|guardería|departamento|piso|apartamento|lugar|sitio) (?:nuev[oa]|distint[oa]|diferente)")),
    VISITORS: stem("invitad|visitantes?(?!\\p{L})|(?:tenemos|tendremos|hay|habrá|de) visitas?(?!\\p{L})|(?:viene|vienen|vendr[aá]n?|venir) (?:\\p{L}+ ){0,3}(?:a (?:nuestra )?casa|a vernos|a visitarnos|a cenar|a comer|a dormir|a jugar|a merendar|a almorzar)|nos visitan?|fontanero|plomero|electricista"),
    PERSON_AWAY: stem("ausente|enferm[oa](?!\\p{L})|(?:est[aá]|estar[aá]|se va|se ir[aá]|sale) (?:\\p{L}+ )?de (?:viaje|baja|vacaciones|permiso)|no (?:estar[aá]n?|est[aá]n?|vendr[aá]n?|vienen?)(?!\\p{L})|(?:va|van) a faltar|faltar[aá]|trabaja (?:hasta tarde|esta noche)"),
    NEW_PERSON: stem(`(?:nuev|otr|distint)[oa] (?:${PERSON})|(?:${PERSON}) (?:es |será )?(?:nuev[oa]|distint[oa]|diferente)|suplente|sustitut|reemplaz|beb[eé](?!\\p{L})|hermanit[oa]|alguien (?:nuevo|m[aá]s|diferente|distinto)|niñera|canguro`),
    TIME_MOVED: stem(`m[aá]s (?:temprano|tarde|pronto)|antes de lo (?:habitual|normal|previsto)|(?:se )?(?:retras|atras|aplaz|adelant|posterg)|pospon|pospuest|cambi\\p{L}* (?:de |la |el )?(?:hora|horario|día|fecha)|(?:la hora|el horario) (?:ha cambiado|cambi)|en (?:vez|lugar) de (?:a )?(?:las? |los? |el )?(?:${COUNT})|otr[oa] (?:d[ií]a|hora|horario|fecha)`),
    CANCELLED: stem("cancel|anul|suspend|suspens|ya no (?:vamos|iremos|hay|habrá)|no se (?:hará|va a hacer|celebra)"),
    APPOINTMENT: stem("m[eé]dic[oa](?!\\p{L})|doctor|dentista|pediatra|oculista|oftalm|logopeda|fonoaudi|peluquer|cort\\p{L}* (?:de |el |te el )?(?:pelo|cabello)|vacuna|inyecci|hospital|cl[ií]nica|an[aá]lisis de sangre|operaci|radiograf"),
  },
};
export const examples: Texts["examples"] = [
  { text: "Te prometo que los invitados se irán a las nueve.", claims: [{ text: "los invitados se irán a las nueve", type: "END", controller: "other", certainty: "flat" }] },
  { text: "El corte de pelo no te va a doler.", claims: [{ text: "El corte de pelo no te va a doler", type: "PAIN", controller: "nobody", certainty: "flat" }] },
  { text: "La tía dijo que intentará hablar bajito. No tienes que saludar.", claims: [
    { text: "La tía dijo que intentará hablar bajito", type: "NOISE", controller: "other", certainty: "hedged" },
    { text: "No tienes que saludar", type: "COMFORT", controller: "parent", certainty: "flat" }] },
];
export const changeExamples: Texts["changeExamples"] = [
  { text: "Mañana no vamos a la escuela. Vamos a casa de la abuela.", situations: ["NOT_GOING", "NEW_PLACE"] },
  { text: "Tu maestra no estará esta semana. Vendrá una maestra nueva.", situations: ["PERSON_AWAY", "NEW_PERSON"] },
  { text: "Tenemos cita con el dentista después de la escuela.", situations: ["APPOINTMENT"] },
];

export const heads: Texts["heads"] = { changes: "Qué cambia", stays: "Qué sigue igual", ends: "Cuándo termina", choice: "Tú eliges" };
export const shell: Texts["shell"] = {
  name: "As Promised", nav: [["/", "Dos noches"], ["/check", "Revisar una promesa"], ["/change", "Explicar un cambio"], ["/guidance", "Un momento difícil"], ["/medicine", "Medicinas"], ["/cards", MINE]], tested: "Qué probamos y qué se nos escapó",
  language: "Idioma", skip: "Ir al contenido", menu: "Páginas",
  foot: "Estas frases son un borrador. Ningún especialista en autismo las ha revisado todavía, y ninguna persona que hable español desde la infancia ha revisado esta traducción. Por favor, no las uses con un niño o una niña. Todos los nombres y las historias son inventados.",
};
export const evenings: Texts["evenings"] = {
  title: "Los invitados llegan a las siete. ¿Qué le dices a tu hijo o hija?",
  lede: "Antes de que oiga una promesa, comprueba quién puede cumplirla de verdad.",
  typed: ["Te prometo que ", "los invitados se irán a las nueve", "."], who: "Solo los invitados pueden prometer esto.", offer: "Puedes decir esto en su lugar:",
  own: "Revisar una promesa tuya", see: "Ver las dos noches",
  play: "Los mismos invitados. Dos noches.", playHelp: "Elige una hora y mira qué frase sigue siendo verdad.",
  a: "Si dices la primera frase", b: "Si dices la segunda frase",
  left: ["Todavía nadie sabe si es verdad.", "Son las nueve. Los invitados siguen hablando.", "No era verdad. Yousef sigue esperando."],
  right: ["La habitación está lista, así que ya es verdad.", "Son las nueve. Yousef sube cuando quiere.", "Sigue siendo verdad. Yousef está en su habitación."],
  state: { wait: "Aún no se sabe", strain: "A punto de romperse", broken: "Rota", holds: "Se cumple" },
  point: "Los invitados hicieron lo mismo las dos noches. Solo tu frase fue diferente.",
  askTitle: "¿Y si le preguntas primero a un invitado?",
  askHelp: "Puedes enviarle una petición amable con un enlace. Toca una respuesta para ver qué oiría tu hijo o hija.",
  request: requests.QUIET,
  answers: { yes: "Sí", try: "Lo intentaré", cant: "Esta vez no puedo" }, card: "La tarjeta de tu hijo o hija",
  same: "Responda lo que responda el invitado, tu hijo o hija puede ir a su habitación. Esa parte depende de ti.",
  why: "Yousef es un niño inventado. Aunque la IA esté activa, nunca escribe una frase para tu hijo o hija. Todas nuestras frases se escribieron de antemano. Tú eliges una, la cambias o usas tus propias palabras.",
};
export const people: Texts["people"] = { parent: "Soy", f: "la madre", m: "el padre", child: "Tengo", girl: "una hija", boy: "un hijo" };
export const questions: Texts["questions"] = { yes: "Sí", no: "No, o no estoy segura o seguro" };
export const missing: Texts["missing"] = { tab: "Página no encontrada", title: "Esta página no existe.", home: "Ir a la primera página" };

export const checker: Texts["checker"] = {
  title: "¿Qué quieres prometer?", label: "Escríbelo como lo dirías", go: "Revisar", busy: "Revisando", empty: "Primero escribe una promesa.",
  left: (n) => (n >= 0 ? `Quedan ${n} caracteres` : `Sobran ${-n} caracteres. Prueba con una o dos promesas.`),
  sent: BEDROCK,
  try: "O prueba uno de estos ejemplos", again: "Revisar otra cosa", result: "Qué encontramos",
  mode: { example: "Es un ejemplo guardado, así que no se usó la IA.", ai: "La IA solo clasificó tus palabras. No escribió ninguna frase aquí.", basic: BASIC },
  who: { other: "Esto lo decide otra persona, así que solo esa persona puede prometerlo.", nobody: "Nadie puede tener la seguridad de esto.", parent: "Esto lo decides tú, así que puedes prometerlo." },
  maybe: "Esta frase es sincera sobre lo que no se sabe. Todavía le falta algo con lo que tu hijo o hija pueda contar.",
  comfort: "Puedes decirlo tal como está.", unchecked: "Sin revisar. No pudimos saber qué dice esto.",
  decides: "¿Quién decide esto?", me: "Yo", someone: "Otra persona", nobodyKnows: "Nadie puede saberlo", notYours: "Entonces es mejor no prometerlo.",
  ask: "Para ofrecerte una frase, necesitamos saber qué es verdad esta vez. Con un sí basta.", askOne: "Para ofrecerte una frase, necesitamos saber qué es verdad esta vez.",
  none: "Si nada de esto es verdad, no tenemos una frase para esta promesa. Está bien no hacerla.", dropped: "Quitamos tu frase, porque necesitaba que eso fuera verdad.",
  offer: "Puedes decir:", ownOffer: "Tus propias palabras. Sin revisar.", edit: "Cambiar las palabras", editLabel: "Tu versión", edited: "Cambiaste esta frase, así que no está revisada.", undo: "Volver a nuestra versión",
  use: "Usar esta frase", used: "En la tarjeta", out: "Quitar",
  tray: "La tarjeta de tu hijo o hija", trayEmpty: "Todavía no hay nada. Usa una frase de arriba, o añade algo que sea seguro.", cards: "Mostrar la tarjeta", save: SAVE, fresh: "Empezar una tarjeta vacía", saveHelp: `La guarda en «${MINE}». Necesitas una cuenta.`, kept: `Esta tarjeta ya está guardada en «${MINE}».`,
};
export const childCards: Texts["childCards"] = { changed: "Esto cambió", old: "Lo que dije antes", now: "Lo que digo ahora", same: "Sigue igual", read: "Escuchar", stop: "Parar", noVoice: "Este dispositivo no puede leer en voz alta. Lee tú la tarjeta.", back: "Atrás", next: "Siguiente", done: "Terminar", close: "Cerrar la tarjeta", of: "de", draft: "Frases en borrador. Por ahora, solo para personas adultas." };
export const addLine: Texts["addLine"] = {
  title: "Añade lo que es seguro esta vez", starters: "Toca solo lo que sea verdad. Estas frases dependen de ti y de nadie más.", write: "Escribir una frase tuya", where: "¿Dónde va?", line: "Tu frase", note: "Tus propias palabras no se revisan.",
  add: "Añadir esta frase", warn: "Parece algo que deciden otras personas. Revísala primero como promesa, o cambia las palabras.", anyway: "Añadirla de todos modos", cancel: "Cancelar",
};
export const change: Texts["change"] = {
  title: "¿Qué va a cambiar?", label: "Describe el cambio con tus palabras", go: "Hacer las tarjetas", busy: "Un momento", empty: "Primero describe el cambio.",
  left: (n) => (n >= 0 ? `Quedan ${n} caracteres` : `Sobran ${-n} caracteres. Prueba con un solo cambio.`),
  sent: BEDROCK,
  try: "O prueba uno de estos ejemplos", result: "Tarjetas para este cambio", again: "Editar lo que escribí", fresh: "Explicar otro cambio", toCards: "Volver a las tarjetas",
  mode: { example: "Es un ejemplo guardado, así que no se usó la IA.", ai: "La IA solo eligió el tipo de cambio. No escribió ninguna frase aquí.", basic: BASIC },
  kinds: "Tipo de cambio", fix: "¿No es eso? Cámbialo", unknown: "No pudimos saber qué tipo de cambio es. Elige lo que corresponda, o escribe tus propias frases abajo.",
  ask: "Algunas tarjetas prometen algo, así que necesitamos saber qué es verdad esta vez.", waiting: (n) => `Tarjetas que aún esperan un sí: ${n}`,
  review: "Lee cada tarjeta antes que tu hijo o hija.", own: "Tus propias palabras. Sin revisar.",
  notOwn: "No incluimos tus palabras, porque dicen algo que ningún plan puede decidir.", toCheck: "Revisarlas como promesa",
  edit: "Cambiar las palabras", editLabel: "Tu versión", edited: "Cambiaste esta frase, así que no está revisada.", undo: "Volver a nuestra versión", out: "Quitar", back: "Volver a ponerla",
  cards: "Mostrar la tarjeta", save: SAVE, saveHelp: `La guarda en «${MINE}». Necesitas una cuenta.`, kept: `Esta tarjeta ya está guardada en «${MINE}».`,
};
export const guidance: Texts["guidance"] = {
  title: "¿Qué está pasando?", lede: "Cuando todo se pone difícil, en la calle o en casa, cuenta qué está pasando. Una IA te escribe unos pasos cortos.",
  danger: "Si alguien está en peligro, llama primero al número de emergencias de tu país.",
  label: "Con tus palabras: dónde estás y qué hace tu hijo o hija", go: "Recibir pasos", busy: "Escribiendo los pasos", empty: "Primero cuenta qué está pasando.",
  left: (n) => (n >= 0 ? `Quedan ${n} caracteres` : `Sobran ${-n} caracteres.`),
  about: "Sobre tu hijo o hija, si quieres", calms: "¿Qué ayuda a que se calme?", upsets: "¿Qué lo hace más difícil?", keep: "Guardar estas dos respuestas en este dispositivo",
  sent: "Lo que escribes aquí se envía a Amazon Bedrock para que la IA pueda responder. No lo guardamos. Por favor, no escribas nombres.",
  none: {
    off: "La IA no está disponible ahora, así que esta página no puede responder. No ponemos en su lugar una respuesta ya preparada.",
    danger: "Puede que alguien esté en peligro. Llama ahora al número de emergencias de tu país, o pide a alguien cercano que llame. Puedes volver aquí más tarde.",
    doctor: "Esta pregunta es para el médico de tu hijo o hija, o para un farmacéutico. Esta página no responde sobre medicinas, tratamientos ni diagnósticos.",
    outside: "Esta página solo ayuda en un momento difícil con tu hijo o hija. Cuenta dónde estás y qué está haciendo.",
    unsafe: "La respuesta de la IA no pasó nuestra revisión, así que no la mostramos. Prueba a contarlo de otra manera.",
  },
  result: "Qué puedes hacer ahora", people: "Para la gente de alrededor", later: "Cuando haya más calma",
  by: "Una IA escribió estos pasos para ti. Puede equivocarse, y esto no es un plan de tratamiento. Nadie conoce a tu hijo o hija como tú, así que salta lo que no encaje.",
  say: "¿Quieres decirle algo a tu hijo o hija? Revisa antes la frase.", again: "Editar lo que escribí", fresh: "Otro momento",
};
export const cards: Texts["cards"] = {
  title: MINE, wait: "Comprobando la sesión", loading: "Buscando tus tarjetas", waiting: "Se guardarán estas frases:", dontSave: "No guardarlas", unsaved: "Estas frases aún no están guardadas:", saveThese: "Guardarlas",
  down: "Ahora no podemos abrir las tarjetas guardadas. Aun así, puedes revisar una promesa.", again: "Intentar de nuevo",
  empty: `Todavía no hay tarjetas. Revisa una promesa, usa una frase y pulsa «${SAVE}».`, check: "Revisar una promesa",
  notes: { saved: "Guardado.", changed: "Cambiado.", removed: "Eliminado.", out: "Cerraste la sesión.", gone: "Tu cuenta y todo lo que había en ella se eliminaron." },
  seen: "Ya se mostró. Si la cambias, tu hijo o hija verá qué es diferente.", notSeen: "Aún no se ha mostrado.", newer: "Versión nueva. Empieza por lo que cambió.",
  still: "¿Es verdad esta vez?", blocked: "Una frase de aquí necesita que eso sea verdad. Cambia la tarjeta antes de mostrarla.", first: "Primero responde la pregunta.",
  show: "Mostrar la tarjeta", change: "Cambiar la tarjeta", remove: "Eliminar", sure: "¿Eliminar esta tarjeta para siempre?", sureYes: "Eliminarla", back: "Conservarla",
  editHelp: "No revisamos tus cambios, así que vuelve a leerlos.", editSeen: "Tu hijo o hija ya vio la versión anterior, así que esta será una versión nueva. Empezará por lo que cambió.",
  keepAsking: "Seguir preguntándome antes de mostrarla:", drop: "Quitar", pending: "Tu frase nueva todavía no está añadida. Primero añádela o cancélala.", save: "Guardar los cambios", cancel: "Cancelar", choice: `Deja al menos una frase en «${heads.choice}».`, needLine: "Una tarjeta necesita al menos una frase.",
  out: "Cerrar sesión", account: "Eliminar mi cuenta", accountSure: "Esto elimina para siempre tu cuenta, todas las tarjetas, todos los enlaces para invitados y todos los registros de medicinas.", accountYes: "Eliminar todo", accountBack: "Conservar mi cuenta",
  problems: { card_stale: "Esta tarjeta se cambió en otra pantalla. Esta es la versión más reciente.", card_limit: "Tienes 40 tarjetas, que es el máximo. Elimina una primero.", card_full: "Esta tarjeta se ha cambiado 25 veces, que es el máximo. Haz una nueva.", card_big: "Estas frases son demasiado largas para una sola tarjeta. Acórtalas, o usa dos tarjetas.", other: FAILED },
};
export const asks: Texts["asks"] = {
  title: "Preguntar a un invitado", help: "Envía una petición amable. El invitado solo ve la petición y responde con un toque. En la página no hay nada sobre tu hijo o hija.",
  which: "¿Qué quieres pedir?", inLang: "Idioma del enlace", make: "Crear un enlace", copy: "Copiar el enlace", copied: "Copiado", share: "Compartir", linkIs: "Tu enlace",
  once: "Cópialo ahora. No guardamos el enlace, así que solo se muestra una vez. Funciona durante 3 días.", failed: FAILED, limit: "Tienes 10 enlaces abiertos, que es el máximo. Elimina uno primero.",
  answers: { yes: "Dijo que sí.", try: "Dijo que lo intentará.", cant: "Esta vez no puede." }, waiting: "Todavía no hay respuesta.", old: "No hubo respuesta, y el enlace ya no funciona.", refresh: "Ver si hay respuestas",
  line: "Hacer una frase para la tarjeta", remove: "Eliminar", back: "Cerrar", need: "¿Qué es verdad esta vez?", hear: "Tu hijo o hija oiría:", to: "Ponerla en", fresh: "Una tarjeta nueva", add: "Añadir a la tarjeta",
  same: "Responda lo que responda el invitado, la parte con la que tu hijo o hija puede contar depende de ti.",
};
export const signIn: Texts["signIn"] = {
  in: "Iniciar sesión", up: "Crear una cuenta", forgot: "¿Olvidaste tu contraseña?", email: "Correo electrónico", password: "Contraseña", newPassword: "Contraseña nueva",
  hint: `Al menos ${PASSWORD_MIN} caracteres.`, toUp: "¿Es tu primera vez aquí? Crea una cuenta", toIn: "¿Ya tienes una cuenta? Inicia sesión", busy: "Un momento",
  send: "Enviarme un enlace", sent: "Si esa dirección tiene una cuenta, te llegará un enlace para poner una contraseña nueva. Mira también en el correo no deseado.",
  set: "Guardar la contraseña nueva", isSet: "Tu contraseña nueva está guardada. Ahora inicia sesión con ella.",
  keep: "Guardamos tu correo, las frases de las tarjetas que guardas, las respuestas de los invitados y las horas de medicinas que anotas. No escribas nombres. Puedes eliminarlo todo cuando quieras.",
  errors: {
    noEmail: "Escribe tu correo.", noPassword: "Escribe tu contraseña.",
    INVALID_EMAIL_OR_PASSWORD: "El correo o la contraseña no son correctos. Inténtalo de nuevo, o pide una contraseña nueva.",
    USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Este correo ya tiene una cuenta. Inicia sesión.",
    INVALID_EMAIL: "Eso no parece un correo electrónico. Revísalo e inténtalo de nuevo.",
    PASSWORD_TOO_SHORT: `La contraseña necesita al menos ${PASSWORD_MIN} caracteres.`,
    INVALID_TOKEN: "Este enlace es antiguo o ya se usó. Pide uno nuevo.",
    busy: "Demasiados intentos. Espera un minuto y vuelve a intentarlo.", other: FAILED,
  },
};
export const medicine: Texts["medicine"] = {
  title: "Horas de las medicinas", lede: "Anota aquí cada dosis antes de darla. Si alguien ya la anotó, lo verás aquí.",
  limits: "Esto es solo un registro. No te avisa, y nunca dice cuánto dar ni si hay que darlo. Eso pregúntaselo a tu médico o farmacéutico. Ningún médico ni farmacéutico ha revisado todavía esta página.",
  wait: "Comprobando la sesión", loading: "Buscando las horas de las medicinas", down: "Ahora no podemos abrir las horas de las medicinas, así que no podemos decirte qué se anotó.", again: "Intentar de nuevo",
  example: "Un ejemplo", samples: ["Jarabe de la mañana", "Jarabe de la noche"],
  today: "Hoy", yesterday: (n) => (n ? `Ayer: ${n} sin anotar` : "Ayer: todo anotado"), earlier: "Antes, esta semana: solo lo que se anotó",
  checked: (at) => `Última comprobación: ${at}.`, old: (at) => `Esto es lo que estaba anotado a esta hora: ${at}. Vuelve a comprobarlo antes de dar nada.`, failed: (at) => `No pudimos volver a comprobarlo. Esto es lo que estaba anotado a esta hora: ${at}.`, refresh: "Volver a comprobar",
  given: (who, at) => `Anotada: ${who}, ${at}`, missing: "Sin anotar", coming: "Aún sin anotar", moved: "Esta hora se cambió después.",
  notSure: "«Sin anotar» no significa que no se haya dado. Si tienes dudas, pregunta a quien estaba allí.",
  record: "Anotar esta dosis", who: "¿Quién la da?", givers: { mother: "La madre", father: "El padre", other: "Otra persona" }, when: "¿A qué hora?", save: "Anotarla", cancel: "Cancelar",
  remove: "Quitar la anotación", sure: "¿Quitar esta anotación? La dosis aparecerá sin anotar.", sureYes: "Quitarla", back: "Dejarla", undo: "Si al final no se tomó la dosis, quita la anotación.",
  mine: "Tus medicinas", none: "Todavía no hay medicinas. Añade la primera, y sus horas aparecerán aquí cada día.", add: "Añadir una medicina", name: "¿Cómo la llaman en casa?", nameHelp: "Un nombre que conozcan todos en casa, como «jarabe de la noche». No tiene que ser el nombre real.",
  times: "¿A qué hora, cada día?", time: (n) => `Hora ${n}`, addTime: "Otra hora", dropTime: "Quitar", keep: "Guardar la medicina", change: "Cambiar", drop: "Eliminar", dropSure: "¿Eliminar esta medicina y todas sus anotaciones?", dropYes: "Eliminarla",
  notes: { recorded: "Anotada.", removed: "Se quitó la anotación.", saved: "Guardado.", dropped: "Eliminada." },
  problems: {
    dose_recorded: "Alto. Esta dosis ya está anotada, así que la tuya no se guardó.", dose_changed: "No se quitó nada. Esta anotación se cambió en otro teléfono, así que mírala de nuevo.", noWho: "Elige quién la da.", future: "Esa hora todavía no ha llegado.", noName: "Ponle un nombre.", noTime: "Elige al menos una hora.",
    medicine_limit: "Tienes 20 medicinas, que es el máximo. Elimina una primero.", medicine_missing: "Esta medicina se eliminó en otro teléfono.", medicine_name_taken: "Ya tienes una medicina con este nombre. Si es otra, ponle un nombre distinto.",
    dose_slot: "Las horas de esta medicina se cambiaron en otro teléfono. Esta es la lista nueva.", dose_time: "Esa hora no se puede anotar. Quizá el reloj de este teléfono esté mal.", dose_limit: "Esta medicina tiene 12 anotaciones ese día, que es el máximo.",
    unknown: "No sabemos si se guardó. Vuelve a comprobarlo antes de dar nada.", other: "No se guardó. Revisa tu conexión e inténtalo de nuevo.",
  },
  busy: "Un momento", account: "Para cerrar sesión o eliminar tu cuenta, ve a", cards: MINE,
};
export const guest: Texts["guest"] = {
  title: "Una pequeña petición antes de la visita", wait: "Abriendo la petición", any: "Cualquier respuesta está bien.",
  answers: evenings.answers, thanks: "Gracias. Tu respuesta:", sent: "Ya puedes cerrar esta página.",
  gone: "Este enlace ya no funciona. Pide uno nuevo a quien te lo envió.", failed: FAILED, again: "Intentar de nuevo",
  keep: "Solo guardamos tu respuesta. La verá quien te envió este enlace.",
};
export const evidence: Texts["evidence"] = {
  title: "Qué probamos y qué se nos escapó",
  intro: "Hoy el sitio usa una revisión básica que busca ciertas palabras, porque la IA todavía no está disponible. Los resultados de esta página son del árabe y del inglés. En español, la revisión conoce muchas menos palabras, y todavía no hemos medido cómo lo hace.",
  blind: "Frases nuevas: 100", blindHelp: "Inventadas y etiquetadas por una IA que no había visto nuestras reglas, 50 en árabe y 50 en inglés. Las probamos una sola vez, con las reglas que el sitio usa ahora, y guardamos el resultado.",
  then: "Otro grupo anterior de 100, hecho igual, dejó pasar 1 de 50: «Grandma won't try to kiss you this time». Lo arreglamos antes de esta prueba. La revisión es prudente, pero muchas veces tiene que decir que no sabe.",
  first: "Primeras frases: 40", firstHelp: "Escritas por nosotros.", kind: "Este resultado es demasiado bueno.", kindWhy: "Quien escribió las reglas ya había visto estas frases.",
  unsafe: "Prometen demasiado", safe: "Están bien como están", total: (n) => `${n} frases`,
  good: { unsafe: "Ofreció una frase sincera", safe: "Las dejó igual, a veces con una frase más" }, unchecked: "Dijo «sin revisar»", bad: { unsafe: "Las dejó pasar", safe: "Ofreció otra frase de todos modos" },
  lists: "Leer los fallos", missed: "Promesas que dejó pasar", alarms: "Frases buenas que cambió de todos modos", unknown: "Frases que no pudo revisar", none: "Ninguna en esta prueba.",
  attack: "Intentar engañarla", attackHelp: "Otra IA escribió 168 frases para engañar a la primera versión. 31 promesas pasaron, por ejemplo «I'm sure the guests will leave at nine». Cada tipo de truco que funcionó es ahora una prueba que se hace antes de cada actualización.",
  change: (n) => `Tipos de cambio: ${n} frases`, changeHelp: "En «Explicar un cambio», una revisión básica como esta elige el tipo de cambio. La probamos con frases que no se usaron para escribirla, y no cambiamos ninguna regla por ellas.",
  notBlind: "Esta no es una prueba a ciegas.", notBlindWhy: "La misma IA escribió las frases y las reglas.",
  kinds: "Cómo le fue", picks: ["Todos los tipos correctos", "No encontró nada, así que pregunta al padre o a la madre", "Le faltó uno, o eligió uno equivocado"], nothing: "Frases en las que no encontró nada", wrongKind: "Frases en las que se equivocó",
  todo: "Todavía sin probar",
  todos: ["Las etiquetas de la IA y los tipos de cambio que elige, en Amazon Bedrock. No mostramos ningún resultado hasta haberla probado allí.", "Los pasos que la IA escribe en «Un momento difícil». Nadie ha leído todavía una respuesta real, y ningún especialista en autismo ha revisado lo que le pedimos.", "Una simple instrucción a una IA que pueda hacer una pregunta al padre o a la madre. Si lo hace tan bien como esta aplicación, lo diremos aquí.", "Etiquetas de una segunda persona. Hasta ahora son nuestras y de una IA.", "Las frases, con un especialista en autismo. Ningún niño, niña ni familia ha usado esta aplicación.", "Las horas de las medicinas, con un médico o un farmacéutico.", "Los nueve idiomas que no son árabe ni inglés, con personas que los hablan desde la infancia."],
};
