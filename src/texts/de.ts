/** German. An AI wrote this, and nobody who grew up with the language has read it yet. The parent is "Sie" and the child is "du". */
import { PASSWORD_MIN } from "../core/limits";
import { any, stem } from "./match";
import type { Texts } from "./shape";

const SAVE = "Für später speichern", MINE = "Meine Karten", FAILED = "Das hat nicht geklappt. Prüfen Sie Ihre Verbindung und versuchen Sie es noch einmal.";
const BEDROCK = "Wenn die KI an ist, gehen Ihre Worte an Amazon Bedrock und werden dort eingeordnet. Wir speichern sie nicht.";
const BASIC = "Nur eine einfache Prüfung. Die KI ist gerade nicht verfügbar. Deshalb suchen wir nur nach bestimmten Wörtern und übersehen mehr.";

export const lines: Texts["lines"] = {
  endGuestsRoom: "Ich weiß nicht, wann die Gäste gehen. Du kannst dich verabschieden und in dein Zimmer gehen, wann immer du willst.",
  endRoom: "Ich weiß nicht, wann es zu Ende ist. Du kannst in dein Zimmer gehen, wann immer du willst.",
  endGuestsTell: "Ich weiß nicht, wann die Gäste gehen. Ich sage es dir, sobald ich es weiß.",
  endTell: "Ich weiß nicht, wann es zu Ende ist. Ich sage es dir, sobald ich es weiß.",
  noiseRoom: "Es kann leise sein oder laut. Wenn es dir zu laut ist, kannst du in dein Zimmer gehen.",
  noiseOut: "Es kann leise sein oder laut. Wenn es dir zu laut ist, sag es mir oder wink mir, und wir gehen zusammen raus.",
  pain: "Ich weiß nicht, ob es wehtut. Ich bin neben dir.",
  touch: "Vielleicht möchte dich jemand umarmen oder küssen. Du darfst Nein sagen. Ich bin neben dir.",
  wait: "Ich weiß nicht, wie lange wir warten. Ich bleibe bei dir, solange wir warten.",
  back: "Ich weiß nicht, um wie viel Uhr alle wieder da sind. Ich sage es dir, sobald ich es weiß.",
  crowd: "Vielleicht sind wenige Leute da, vielleicht viele. Wenn es dir zu viele sind, sag es mir oder wink mir, und wir gehen zusammen raus.",
  liking: "Ich weiß nicht, was andere mögen oder machen wollen. Du kannst bei mir bleiben.",
  plan: "Der Plan ist: {plan}. Wenn sich der Plan ändert, sage ich es dir.",
  room: "Du kannst in dein Zimmer gehen, wann immer du willst.",
  there: "Ich bin bei dir.",
  tell: "Wenn sich etwas ändert, sage ich es dir.",
  out: "Wenn du rausgehen willst, sag es mir oder wink mir, und wir gehen zusammen raus.",
  askRoom: "Ist das Zimmer Ihres Kindes die ganze Zeit frei, und darf Ihr Kind jederzeit dorthin gehen?",
  askThere: "Sind Sie die ganze Zeit neben Ihrem Kind?",
  askTell: "Können Sie es Ihrem Kind sagen, sobald Sie es wissen und sobald sich etwas ändert?",
  askOut: "Können Sie mit Ihrem Kind rausgehen, sobald es darum bittet?",
  dinner: "Das Abendessen ist zur gleichen Zeit wie jeden Tag.",
  bed: "Dein Bett und deine Spielsachen bleiben, wo sie sind.",
  hello: "Du musst nicht Hallo sagen.",
  noHugs: "Du darfst Nein sagen, wenn dich jemand umarmen will.",
  feelings: "Es ist in Ordnung, wenn du diese Änderung nicht magst. Du kannst es mir sagen oder zeigen.",
  notGoing: "Es gibt einen Ort, an den wir oft gehen. Dieses Mal gehen wir nicht dorthin.",
  goAgain: "Sobald ich weiß, wann wir wieder hingehen, sage ich es dir.",
  newPlace: "Dieses Mal gehen wir an einen anderen Ort. Manches ist dort vielleicht nicht so wie sonst.",
  leaveWhen: "Ich weiß nicht genau, wann wir gehen. Ich sage es dir, sobald ich es weiß.",
  visitors: "Es kommen Leute zu uns nach Hause. Es kann leise sein oder laut.",
  helloWave: "Du kannst Hallo sagen oder winken. Du kannst auch beides lassen.",
  away: "Jemand, den du sonst siehst, ist dieses Mal nicht da.",
  newPerson: "Es wird jemand Neues da sein. Vielleicht kennst du die Person noch nicht.",
  noTalk: "Du musst nicht gleich mit der Person sprechen.",
  newTime: "Das ist dieses Mal zu einer anderen Zeit als sonst.",
  timeAgain: "Wenn sich die Zeit noch einmal ändert, sage ich es dir.",
  cancelled: "Wir hatten einen Plan. Das findet jetzt nicht statt.",
  notYou: "Das liegt nicht an etwas, das du getan hast.",
  newPlan: "Wenn wir einen neuen Plan machen, sage ich es dir.",
  hand: "Du kannst meine Hand halten.",
  askedQuiet: "Ich habe einen der Gäste gebeten, leise zu sprechen.",
  askedNoHug: "Ich habe einen der Gäste gebeten, ohne Umarmung und ohne Kuss Hallo zu sagen.",
  askedLeaving: "Ich habe einen der Gäste gebeten, uns zehn Minuten vor dem Gehen Bescheid zu sagen.",
  saidYes: "Die Person hat Ja gesagt.",
  saidTry: "Die Person hat gesagt, dass sie es versucht.",
};
export const situations: Texts["situations"] = {
  NOT_GOING: "Nicht an einen gewohnten Ort gehen", NEW_PLACE: "An einen anderen Ort gehen", VISITORS: "Es kommt Besuch", PERSON_AWAY: "Jemand ist nicht da",
  NEW_PERSON: "Jemand Neues", TIME_MOVED: "Eine andere Zeit", CANCELLED: "Ein Plan fällt aus", APPOINTMENT: "Arzt, Zahnarzt oder Friseur",
};
export const requests: Texts["requests"] = {
  QUIET: "Könnten Sie während des Besuchs leise sprechen?",
  NO_HUG: "Könnten Sie zur Begrüßung winken, ohne Umarmung und ohne Kuss?",
  TELL_LEAVING: "Könnten Sie uns zehn Minuten vor dem Gehen Bescheid sagen?",
};

const PERSON = "lehrer|erzieher|babysitter|schüler|fahrer|busfahrer|arzt|ärztin|zahnarzt|zahnärztin|betreuer|therapeut|kind(?!\\p{L})|mitschüler|nachbar|person|trainer|frau(?!\\p{L})|mann(?!\\p{L})|logopäd";
const GO = "(?:geh|fahr|fähr|flieg)(?:e|en|st|t)?(?!\\p{L})", TO = "(?:zu|zum|zur|in|ins|nach|ans|an|auf)(?!\\p{L})";
export const words: Texts["words"] = {
  promise: "(?:ich|wir) (?:versprech(?:e|en)|schwör(?:e|en)|garantier(?:e|en)|versicher(?:e|n))(?!\\p{L})(?: (?:es|dir|euch)(?!\\p{L}))*(?:,? dass(?!\\p{L}))?|ich (?:bin (?:mir )?(?:ganz |sehr )?sicher|weiß|glaube|denke)(?!\\p{L}),? dass(?!\\p{L})|versprochen|(?:großes )?ehrenwort",
  join: "und|aber|dann|also|danach|denn",
  kinds: [
    ["PAIN", stem("weh(?:tu\\p{L}*|getan|zutun)?(?!\\p{L})|schmerz|spritze|impf|nadel|pie?ks|blut|verletz|(?:gar )?nichts (?:spüren|merken|fühlen)|(?:spürst|merkst|fühlst) (?:\\p{L}+ ){0,2}nichts|brennt|brennen")],
    ["TOUCH", stem("umarm|umärm|kuss|küss|bussi|anfass|angefasst|fass(?:t|en) (?:\\p{L}+ ){0,3}an(?!\\p{L})|berühr|anrühr|drück|knuddel|kuschel|kitzel|streichel|hand (?:geben|gibt|schütteln)|auf den arm")],
    ["WAIT", stem("(?<!auf dich )wart(?!un)(?!\\p{L}* (?:\\p{L}+ ){0,3}auf dich)|gewartet|schlange(?!\\p{L})|anstehen|(?:gleich|bald|als nächstes|sofort) dran(?!\\p{L})|an der reihe")],
    ["CROWD", stem("(?:zu |so |sehr )?(?:viel|wenig|kaum|kein|ein paar)(?:e|en)? (?:\\p{L}+ )?(?:leute|menschen|kinder|gäste|personen)|niemand (?:\\p{L}+ )?(?:da|dort)(?!\\p{L})|überfüll|gedräng|menschenmeng|voll(?!\\p{L})|leer(?!\\p{L})|(?:viel|nichts|wenig) los(?!\\p{L})")],
    ["NOISE", stem("laut(?:e|er|es|en|stärke)?(?!\\p{L})|leise|ruhig|stille?(?!\\p{L})|lärm|krach|schrei|geschrien|brüll|kreisch|flüster|musik|stimmen?(?!\\p{L})|geräusch|feuerwerk|böller")],
    ["END", any(stem("(?<!(?:^|[^\\p{L}])(?:in|ins|zum|zur|auf|mit) (?:\\p{L}+ ){1,3})(?:geht|gehen|gehn|gegangen)(?!\\p{L})(?! (?:\\p{L}+ ){0,3}(?:in|ins|zum|zur|zu|auf|mit|an|los)(?!\\p{L}))"), stem("verlass|abreis|abfahr|(?:sind|ist) (?:\\p{L}+ ){0,2}weg(?!\\p{L})|aufhör|hör(?:t|en) (?:\\p{L}+ ){0,3}auf(?!\\p{L})|zu ende|end(?:e|et|en)(?!\\p{L})|(?:ist|sind|wird) (?:\\p{L}+ ){0,3}vorbei(?!\\p{L})|vorbei (?:ist|sein|sind)(?!\\p{L})|fertig|dauer|schließ|schluss|bleib(?:en|t) (?:\\p{L}+ ){0,3}(?:nur|bis|kurz|lange?|stunden?|minuten)(?!\\p{L})|fahr(?:en|t) (?:\\p{L}+ ){0,3}(?:weg|ab|heim)(?!\\p{L})|(?:fahren|gehen) (?:\\p{L}+ ){0,4}nach hause(?!\\p{L})|(?<!(?:papa|mama|vater|mutter) )fährt (?:\\p{L}+ ){0,4}nach hause(?!\\p{L})"))],
    ["RETURN", stem("zurück|wieder (?:da|hier|zu ?hause|daheim)(?!\\p{L})|heim(?:komm|kehr)|wiederkomm|nach hause(?! (?:gehen|fahren))|komm\\p{L}* (?:[^\\s,]+ ){0,4}heim(?!\\p{L})")],
    ["LIKING", stem("gefall|gefäll|mög(?:en|t)(?!\\p{L})|mag(?:st)?(?!\\p{L})|spaß|spass|nett|freundlich|lieb(?:e|er|en|s)?(?!\\p{L})|lustig|freu(?!nd)|schmeck|spiel\\p{L}* (?:\\p{L}+ ){0,3}mit dir|mit dir (?:\\p{L}+ ){0,2}spiel|glücklich|brav")],
    ["PLAN", stem("komm(?:t|en|e|st)?(?!\\p{L})|besuch|termin|geplant|ankunft|ankomm|beginn|fäng(?:t|st)|anfang|geht (?:\\p{L}+ ){0,3}los|holt?(?:en)? (?:[^\\s,]+ ){0,5}ab(?!\\p{L})|abhol|öffne")],
  ],
  self: /^(?:[^\s,]+ ){0,3}(?:ich|wir)(?!\p{L})/iu,
  doubt: stem("vielleicht|wahrscheinlich|vermutlich|hoffentlich|normalerweise|eigentlich|möglicherweise|(?:hat|haben) (?:\\p{L}+ ){0,2}gesagt|sag(?:t|en)(?!\\p{L})|versuch|hoff|wenn alles gut|weiß nicht|nicht sicher|(?<!\\p{L} )es kann(?!\\p{L})(?! nicht)|kann (?:es|sein)(?!\\p{L})(?! nicht)|könnte"),
  unsure: /(?:ich|wir) (?:weiß|wissen) (?:(?:noch|leider|auch) )*nicht(?:,? (?:genau,? )?(?:wann|ob|wie|was|wer|um wie)(?!\p{L}))?|ich bin (?:mir )?(?:noch )?nicht sicher(?:,? (?:ob|wann|dass)(?!\p{L}))?|(?:ich|wir) (?:hoffen?|glauben?|denken?)(?:,? dass(?!\p{L}))?/iu,
  guests: stem("gast(?!\\p{L})|gäste|besuch(?:er)?(?!\\p{L})"),
  love: "(?:ich|mama|papa) (?:hab|habe|hat) dich (?:(?:ganz|sehr|so) )?(?:(?:doll|arg) )?lieb|(?:ich|mama|papa) liebt?e? dich(?: (?:sehr|immer|über alles))?|ich (?:bin|bleibe) (?:(?:immer|die ganze zeit) )?(?:bei dir|neben dir|für dich da)|ich bin (?:(?:so|sehr) )?stolz auf dich|ich bin (?:nicht böse auf dich|dir nicht böse)",
  may: "du (?:musst|brauchst) (?:nicht|niemandem|niemanden|keinem|keinen|mit niemandem|mit keinem|ihnen nicht|den gästen nicht) (?:(?:hallo|tschüss|guten tag) (?:zu )?sagen|(?:zu )?(?:sprechen|reden|spielen|umarmen|küssen|begrüßen)|mit(?:zu)?spielen|die hand (?:zu )?geben)|du (?:darfst|kannst) (?:immer )?nein sagen(?:,? wenn dich jemand (?:umarmen|küssen)(?: oder (?:umarmen|küssen))? (?:will|möchte))?",
  changes: {
    NOT_GOING: stem(`${GO} (?:\\p{L}+ ){0,3}nicht (?:mehr )?${TO}|nicht ${TO} (?:\\p{L}+ ){1,3}(?:gehen|gehe|gehst|geht|fahren)(?!\\p{L})|kein(?:e|en)? (?:schule|kita|kindergarten|unterricht|training|schwimmen|verein|fußball|kurs)(?!\\p{L})|(?:schule|kita|kindergarten) (?:\\p{L}+ ){0,3}(?:zu|geschlossen)(?!\\p{L})(?! hause)|bleib\\p{L}* (?:\\p{L}+ ){0,3}(?:zu ?hause|daheim)`),
    NEW_PLACE: any(stem(`${GO}(?! (?:\\p{L}+ ){0,3}nicht(?!\\p{L}))(?: \\p{L}+){0,3}? ${TO}(?! (?:(?:der|die|den|dem|das|ihrer|seiner|deiner) )?(?:schule|kita|kindergarten|hause|haus(?!\\p{L})|bett|arbeit|\\p{L}*arzt|\\p{L}*ärztin|friseur|frisör|toilette|klo(?!\\p{L})|krankenhaus|klinik|unterricht|therapie|logopäd|impf|dienstreise|geschäftsreise|\\p{Nd}))`), stem("wir (?:\\p{L}+ ){0,2}verreisen|verreisen wir|(?:in den|im|unser) urlaub|umzieh|umzug|ziehen (?:\\p{L}+ ){0,3}um(?!\\p{L})|übernacht|hotel|flugzeug|flughafen|(?:neue|andere)[nrs]? (?:schule|wohnung|haus|klasse|kita|kindergarten|ort)(?!\\p{L})")),
    VISITORS: stem("gäste|gast(?!\\p{L})|(?:bekommen|haben|kriegen|kommt|zu) (?:\\p{L}+ ){0,2}besuch(?!\\p{L})|besuch (?:kommt|bekommen)|besuch\\p{L}* uns|uns (?:\\p{L}+ )?besuch|komm\\p{L}* (?:[^\\s,]+ ){0,4}(?:zu uns|vorbei|zum essen|zum spielen)(?!\\p{L})|zu uns (?:\\p{L}+ ){0,3}komm|handwerker|klempner|elektriker"),
    PERSON_AWAY: stem("krank(?!\\p{L})|(?:ist|sind|wird) (?:\\p{L}+ ){0,4}nicht (?:da|dabei|hier|zu ?hause)(?!\\p{L})|nicht da(?!\\p{L})|verreist|dienstreise|geschäftsreise|(?:ist|sind) (?:\\p{L}+ ){0,3}(?:im urlaub|weg|im krankenhaus)(?!\\p{L})|fehlt|fehlen|abwesend|arbeitet (?:\\p{L}+ )?(?:länger|lange)|kommt (?:\\p{L}+ ){0,3}nicht(?!\\p{L})"),
    NEW_PERSON: stem(`(?:neue|andere)[nrms]? (?:${PERSON})|vertretung|aushilfe|babysitter|jemand (?:neues|anderes|anderer|neuer)|baby(?!\\p{L})|geschwisterchen`),
    TIME_MOVED: any(/(?<=\S )(?:früher|später)(?!\p{L})/u, stem("verschob|verschieb|verspät|vorverleg|verlegt|andere[rnms]? (?:uhrzeit|zeit|tag|termin)|statt (?:um |am )?(?:\\p{Nd}|eins|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)|(?:uhrzeit|zeit|zeiten) (?:\\p{L}+ ){0,2}(?:ge)?änder")),
    CANCELLED: stem("abgesagt|absag|sagt? (?:\\p{L}+ ){0,4}ab(?!\\p{L})|fäll(?:t|st) (?:\\p{L}+ ){0,3}aus(?!\\p{L})|fallen (?:\\p{L}+ ){0,3}aus(?!\\p{L})|ausfall|ausgefallen|find\\p{L}* (?:\\p{L}+ ){0,4}nicht statt|nicht stattfind|gestrichen|storniert"),
    APPOINTMENT: stem("\\p{L}*(?:arzt|ärztin|ärzte)|doktor|friseur|frisör|haare? (?:\\p{L}+ )?(?:schneiden|geschnitten)|haarschnitt|haareschneiden|spritze|impf|krankenhaus|klinik|logopäd|blutabnahme|blut abnehmen|operation|röntgen|optiker"),
  },
};
export const examples: Texts["examples"] = [
  { text: "Ich verspreche dir, dass die Gäste um neun Uhr gehen.", claims: [{ text: "die Gäste um neun Uhr gehen", type: "END", controller: "other", certainty: "flat" }] },
  { text: "Haareschneiden tut nicht weh.", claims: [{ text: "Haareschneiden tut nicht weh", type: "PAIN", controller: "nobody", certainty: "flat" }] },
  { text: "Tante Mona hat gesagt, dass sie versucht, leise zu sprechen. Du musst nicht Hallo sagen.", claims: [
    { text: "Tante Mona hat gesagt, dass sie versucht, leise zu sprechen", type: "NOISE", controller: "other", certainty: "hedged" },
    { text: "Du musst nicht Hallo sagen", type: "COMFORT", controller: "parent", certainty: "flat" }] },
];
export const changeExamples: Texts["changeExamples"] = [
  { text: "Morgen gehen wir nicht in die Schule. Wir gehen zu Oma.", situations: ["NOT_GOING", "NEW_PLACE"] },
  { text: "Deine Lehrerin ist diese Woche nicht da. Es kommt eine neue Lehrerin.", situations: ["PERSON_AWAY", "NEW_PERSON"] },
  { text: "Nach der Schule haben wir einen Termin beim Zahnarzt.", situations: ["APPOINTMENT"] },
];

export const heads: Texts["heads"] = { changes: "Was sich ändert", stays: "Was gleich bleibt", ends: "Wann es zu Ende ist", choice: "Du entscheidest" };
export const shell: Texts["shell"] = {
  name: "As Promised", nav: [["/", "Zwei Abende"], ["/check", "Versprechen prüfen"], ["/change", "Änderung erklären"], ["/guidance", "Schwieriger Moment"], ["/medicine", "Medikamente"], ["/cards", MINE]], tested: "Was wir getestet haben und was uns entgangen ist",
  language: "Sprache", skip: "Zum Inhalt", menu: "Seiten",
  foot: "Diese Sätze sind ein Entwurf. Noch hat sie niemand mit Fachwissen über Autismus geprüft, und noch hat niemand mit Deutsch als Muttersprache diese Übersetzung gelesen. Bitte benutzen Sie sie nicht mit einem Kind. Alle Namen und Geschichten sind erfunden.",
};
export const evenings: Texts["evenings"] = {
  title: "Um sieben kommen die Gäste. Was sagen Sie Ihrem Kind?",
  lede: "Prüfen Sie, wer ein Versprechen wirklich halten kann, bevor Ihr Kind es hört.",
  typed: ["Ich verspreche dir: ", "Die Gäste gehen um neun", "."], who: "Das können nur die Gäste versprechen.", offer: "Sie können stattdessen das sagen:",
  own: "Ein eigenes Versprechen prüfen", see: "Beide Abende ansehen",
  play: "Dieselben Gäste. Zwei Abende.", playHelp: "Wählen Sie eine Uhrzeit und sehen Sie, welcher Satz noch stimmt.",
  a: "Wenn Sie den ersten Satz sagen", b: "Wenn Sie den zweiten Satz sagen",
  left: ["Noch weiß niemand, ob das stimmt.", "Es ist neun. Die Gäste reden noch.", "Es hat nicht gestimmt. Yousef wartet noch."],
  right: ["Das Zimmer ist frei. Der Satz stimmt also schon.", "Es ist neun. Yousef geht hoch, wann er will.", "Stimmt noch. Yousef ist in seinem Zimmer."],
  state: { wait: "Noch nicht bekannt", strain: "Kurz vor dem Brechen", broken: "Gebrochen", holds: "Hält" },
  point: "Die Gäste haben an beiden Abenden das Gleiche getan. Nur Ihr Satz war anders.",
  askTitle: "Und wenn Sie zuerst den Gast fragen?",
  askHelp: "Sie können einem Gast eine freundliche Bitte als Link schicken. Tippen Sie auf eine Antwort und sehen Sie, was Ihr Kind hören würde.",
  request: requests.QUIET,
  answers: { yes: "Ja", try: "Ich versuche es", cant: "Dieses Mal geht es nicht" }, card: "Die Karte für Ihr Kind",
  same: "Egal, was der Gast antwortet: Ihr Kind kann immer in sein Zimmer gehen. Dieser Teil kommt von Ihnen.",
  why: "Yousef ist ein erfundenes Kind. Auch wenn die KI an ist, schreibt sie nie einen Satz für Ihr Kind. Alle unsere Sätze wurden vorher geschrieben. Sie wählen einen aus, ändern ihn oder nehmen Ihre eigenen Worte.",
};
export const people: Texts["people"] = { parent: "Ich bin", f: "die Mutter", m: "der Vater", child: "Mein Kind ist", girl: "ein Mädchen", boy: "ein Junge" };
export const questions: Texts["questions"] = { yes: "Ja", no: "Nein, oder nicht sicher" };
export const missing: Texts["missing"] = { tab: "Seite nicht gefunden", title: "Diese Seite gibt es nicht.", home: "Zur ersten Seite" };

export const checker: Texts["checker"] = {
  title: "Was möchten Sie versprechen?", label: "Schreiben Sie es so, wie Sie es sagen würden", go: "Prüfen", busy: "Wird geprüft", empty: "Schreiben Sie zuerst ein Versprechen.",
  left: (n) => (n >= 0 ? `Noch ${n} Zeichen` : `${-n} Zeichen zu lang. Versuchen Sie es mit ein oder zwei Versprechen.`),
  sent: BEDROCK,
  try: "Oder probieren Sie eines davon", again: "Etwas anderes prüfen", result: "Was wir gefunden haben",
  mode: { example: "Das ist ein gespeichertes Beispiel. Die KI wurde nicht benutzt.", ai: "Die KI hat Ihre Worte nur eingeordnet. Sie hat hier keinen Satz geschrieben.", basic: BASIC },
  who: { other: "Das entscheidet jemand anderes. Nur diese Person kann es versprechen.", nobody: "Niemand kann sich dabei sicher sein.", parent: "Das entscheiden Sie. Also können Sie es versprechen." },
  maybe: "Der Satz sagt ehrlich, was man nicht weiß. Es fehlt noch etwas, worauf Ihr Kind sich verlassen kann.",
  comfort: "Das können Sie so sagen.", unchecked: "Nicht geprüft. Wir konnten nicht erkennen, was das heißt.",
  decides: "Wer entscheidet das?", me: "Ich", someone: "Jemand anderes", nobodyKnows: "Das kann niemand wissen", notYours: "Dann ist es besser, es nicht zu versprechen.",
  ask: "Damit wir Ihnen einen Satz anbieten können, müssen wir wissen, was dieses Mal stimmt. Ein Ja genügt.", askOne: "Damit wir Ihnen einen Satz anbieten können, müssen wir wissen, was dieses Mal stimmt.",
  none: "Wenn nichts davon stimmt, haben wir keinen Satz für dieses Versprechen. Sie können es einfach weglassen.", dropped: "Wir haben Ihren Satz herausgenommen, weil das dafür stimmen müsste.",
  offer: "Sie können sagen:", ownOffer: "Ihre eigenen Worte. Nicht geprüft.", edit: "Worte ändern", editLabel: "Ihre Fassung", edited: "Sie haben diesen Satz geändert. Er wurde nicht geprüft.", undo: "Wieder unsere Fassung nehmen",
  use: "Diesen Satz nehmen", used: "Auf der Karte", out: "Herausnehmen",
  tray: "Die Karte für Ihr Kind", trayEmpty: "Noch nichts da. Nehmen Sie einen Satz von oben oder fügen Sie etwas hinzu, das sicher ist.", cards: "Karte zeigen", save: SAVE, fresh: "Leere Karte beginnen", saveHelp: `Kommt in „${MINE}“. Dafür brauchen Sie ein Konto.`, kept: `Diese Karte ist schon in „${MINE}“ gespeichert.`,
};
export const childCards: Texts["childCards"] = { changed: "Das hat sich geändert", old: "Was ich vorher gesagt habe", now: "Was ich jetzt sage", same: "Immer noch gleich", read: "Anhören", stop: "Stopp", noVoice: "Dieses Gerät kann nicht vorlesen. Lesen Sie es zusammen.", back: "Zurück", next: "Weiter", done: "Fertig", close: "Karte schließen", of: "von", draft: "Sätze im Entwurf. Im Moment nur für Erwachsene." };
export const addLine: Texts["addLine"] = {
  title: "Fügen Sie hinzu, was dieses Mal sicher ist", starters: "Tippen Sie nur an, was stimmt. Diese Sätze kommen von Ihnen und hängen von niemandem sonst ab.", write: "Einen eigenen Satz schreiben", where: "Wohin gehört er?", line: "Ihr Satz", note: "Ihre eigenen Worte werden nicht geprüft.",
  add: "Satz hinzufügen", warn: "Das klingt nach etwas, das andere entscheiden. Prüfen Sie es zuerst als Versprechen, oder ändern Sie die Worte.", anyway: "Trotzdem hinzufügen", cancel: "Abbrechen",
};
export const change: Texts["change"] = {
  title: "Was wird sich ändern?", label: "Beschreiben Sie die Änderung mit eigenen Worten", go: "Karten machen", busy: "Einen Moment", empty: "Beschreiben Sie zuerst die Änderung.",
  left: (n) => (n >= 0 ? `Noch ${n} Zeichen` : `${-n} Zeichen zu lang. Nehmen Sie eine Änderung nach der anderen.`),
  sent: BEDROCK,
  try: "Oder probieren Sie eines davon", result: "Karten für diese Änderung", again: "Meinen Text ändern", fresh: "Eine andere Änderung erklären", toCards: "Zurück zu den Karten",
  mode: { example: "Das ist ein gespeichertes Beispiel. Die KI wurde nicht benutzt.", ai: "Die KI hat nur die Art der Änderung ausgewählt. Sie hat hier keinen Satz geschrieben.", basic: BASIC },
  kinds: "Art der Änderung", fix: "Stimmt nicht? Ändern", unknown: "Wir konnten nicht erkennen, welche Art von Änderung das ist. Wählen Sie, was passt, oder schreiben Sie unten eigene Sätze.",
  ask: "Manche Karten versprechen etwas. Deshalb müssen wir wissen, was dieses Mal stimmt.", waiting: (n) => `Karten, die noch auf ein Ja warten: ${n}`,
  review: "Lesen Sie jede Karte, bevor Ihr Kind sie sieht.", own: "Ihre eigenen Worte. Nicht geprüft.",
  notOwn: "Wir haben Ihre eigenen Worte weggelassen, weil sie etwas sagen, das kein Plan entscheiden kann.", toCheck: "Als Versprechen prüfen",
  edit: "Worte ändern", editLabel: "Ihre Fassung", edited: "Sie haben diesen Satz geändert. Er wurde nicht geprüft.", undo: "Wieder unsere Fassung nehmen", out: "Herausnehmen", back: "Wieder hineinnehmen",
  cards: "Karte zeigen", save: SAVE, saveHelp: `Kommt in „${MINE}“. Dafür brauchen Sie ein Konto.`, kept: `Diese Karte ist schon in „${MINE}“ gespeichert.`,
};
export const guidance: Texts["guidance"] = {
  title: "Was passiert gerade?", lede: "Wenn es unterwegs oder zu Hause schwierig wird, schreiben Sie, was gerade passiert. Eine KI schreibt Ihnen ein paar kurze Schritte.",
  danger: "Wenn jemand in Gefahr ist, rufen Sie zuerst den Notruf in Ihrem Land an.",
  label: "Mit eigenen Worten: Wo sind Sie, und was macht Ihr Kind?", go: "Schritte bekommen", busy: "Die Schritte werden geschrieben", empty: "Schreiben Sie zuerst, was gerade passiert.",
  left: (n) => (n >= 0 ? `Noch ${n} Zeichen` : `${-n} Zeichen zu lang.`),
  about: "Über Ihr Kind, wenn Sie möchten", calms: "Was beruhigt Ihr Kind?", upsets: "Was macht es schwerer?", keep: "Diese beiden Antworten auf diesem Gerät behalten",
  sent: "Was Sie hier schreiben, geht an Amazon Bedrock, damit die KI antworten kann. Wir speichern es nicht. Bitte schreiben Sie keine Namen.",
  none: {
    off: "Die KI ist gerade nicht verfügbar, deshalb kann diese Seite nicht antworten. Wir zeigen stattdessen keine vorgefertigte Antwort.",
    danger: "Vielleicht ist jemand in Gefahr. Rufen Sie jetzt den Notruf in Ihrem Land an, oder bitten Sie jemanden in der Nähe darum. Sie können später hierher zurückkommen.",
    doctor: "Das ist eine Frage für die Arztpraxis Ihres Kindes oder für die Apotheke. Diese Seite antwortet nicht auf Fragen zu Medikamenten, Behandlung oder Diagnose.",
    outside: "Diese Seite hilft nur in einem schwierigen Moment mit Ihrem Kind. Schreiben Sie, wo Sie sind und was Ihr Kind macht.",
    unsafe: "Die Antwort der KI hat unsere Prüfung nicht bestanden, deshalb zeigen wir sie nicht. Versuchen Sie es mit anderen Worten.",
  },
  result: "Was Sie jetzt tun können", people: "Für die Menschen um Sie herum", later: "Wenn es ruhiger ist",
  by: "Eine KI hat diese Schritte für Sie geschrieben. Sie kann sich irren, und das ist kein Behandlungsplan. Sie kennen Ihr Kind am besten: Lassen Sie weg, was nicht passt.",
  say: "Möchten Sie Ihrem Kind etwas sagen? Prüfen Sie den Satz zuerst.", again: "Meinen Text ändern", fresh: "Ein anderer Moment",
};
export const cards: Texts["cards"] = {
  title: MINE, wait: "Anmeldung wird geprüft", loading: "Ihre Karten werden geholt", waiting: "Diese Sätze werden gespeichert:", dontSave: "Nicht speichern", unsaved: "Diese Sätze sind noch nicht gespeichert:", saveThese: "Speichern",
  down: "Die gespeicherten Karten sind gerade nicht erreichbar. Ein Versprechen können Sie trotzdem prüfen.", again: "Noch einmal versuchen",
  empty: `Noch keine Karten. Prüfen Sie ein Versprechen, nehmen Sie einen Satz und drücken Sie dann „${SAVE}“.`, check: "Ein Versprechen prüfen",
  notes: { saved: "Gespeichert.", changed: "Geändert.", removed: "Gelöscht.", out: "Sie sind abgemeldet.", gone: "Ihr Konto und alles darin ist gelöscht." },
  seen: "Schon gezeigt. Wenn Sie die Karte ändern, sieht Ihr Kind, was anders ist.", notSeen: "Noch nicht gezeigt.", newer: "Neue Fassung. Sie beginnt mit dem, was sich geändert hat.",
  still: "Stimmt das dieses Mal?", blocked: "Für einen Satz hier muss das stimmen. Ändern Sie die Karte, bevor Sie sie zeigen.", first: "Beantworten Sie zuerst die Frage.",
  show: "Karte zeigen", change: "Karte ändern", remove: "Löschen", sure: "Diese Karte endgültig löschen?", sureYes: "Löschen", back: "Behalten",
  editHelp: "Wir prüfen Ihre Änderungen nicht. Lesen Sie sie bitte selbst noch einmal.", editSeen: "Ihr Kind hat die alte Fassung gesehen, deshalb wird das eine neue. Sie beginnt mit dem, was sich geändert hat.",
  keepAsking: "Weiter nachfragen, bevor ich sie zeige:", drop: "Herausnehmen", pending: "Ihr neuer Satz ist noch nicht hinzugefügt. Fügen Sie ihn hinzu oder brechen Sie ab.", save: "Änderungen speichern", cancel: "Abbrechen", choice: `Lassen Sie mindestens einen Satz unter „${heads.choice}“ stehen.`, needLine: "Eine Karte braucht mindestens einen Satz.",
  out: "Abmelden", account: "Mein Konto löschen", accountSure: "Das löscht Ihr Konto, alle Karten, alle Gäste-Links und alle Medikamenten-Einträge endgültig.", accountYes: "Alles löschen", accountBack: "Konto behalten",
  problems: { card_stale: "Diese Karte wurde auf einem anderen Bildschirm geändert. Das ist die neueste Fassung.", card_limit: "Sie haben 40 Karten. Mehr speichern wir nicht. Löschen Sie zuerst eine.", card_full: "Diese Karte wurde 25-mal geändert. Mehr speichern wir nicht. Machen Sie eine neue.", card_big: "Diese Sätze sind zu lang für eine Karte. Kürzen Sie sie oder nehmen Sie zwei Karten.", other: FAILED },
};
export const asks: Texts["asks"] = {
  title: "Einen Gast bitten", help: "Schicken Sie eine freundliche Bitte. Der Gast sieht nur die Bitte und antwortet mit einem Tippen. Über Ihr Kind steht nichts auf der Seite.",
  which: "Worum möchten Sie bitten?", inLang: "Sprache des Links", make: "Link erstellen", copy: "Link kopieren", copied: "Kopiert", share: "Teilen", linkIs: "Ihr Link",
  once: "Kopieren Sie ihn jetzt. Wir speichern den Link nicht, deshalb sehen Sie ihn nur einmal. Er funktioniert 3 Tage lang.", failed: FAILED, limit: "Sie haben 10 offene Links. Mehr geht nicht. Löschen Sie zuerst einen.",
  answers: { yes: "Die Person hat Ja gesagt.", try: "Die Person will es versuchen.", cant: "Dieses Mal geht es nicht." }, waiting: "Noch keine Antwort.", old: "Keine Antwort, und der Link ist abgelaufen.", refresh: "Nach Antworten sehen",
  line: "Einen Satz für die Karte machen", remove: "Löschen", back: "Schließen", need: "Was stimmt dieses Mal?", hear: "Ihr Kind würde hören:", to: "Auf diese Karte", fresh: "Eine neue Karte", add: "Zur Karte hinzufügen",
  same: "Egal, was der Gast antwortet: Der Teil, auf den Ihr Kind sich verlassen kann, kommt von Ihnen.",
};
export const signIn: Texts["signIn"] = {
  in: "Anmelden", up: "Konto erstellen", forgot: "Passwort vergessen?", email: "E-Mail", password: "Passwort", newPassword: "Neues Passwort",
  hint: `Mindestens ${PASSWORD_MIN} Zeichen.`, toUp: "Neu hier? Konto erstellen", toIn: "Schon ein Konto? Anmelden", busy: "Einen Moment",
  send: "Link per E-Mail schicken", sent: "Wenn es zu dieser Adresse ein Konto gibt, ist ein Link für ein neues Passwort unterwegs. Sehen Sie auch im Spam-Ordner nach.",
  set: "Neues Passwort speichern", isSet: "Ihr neues Passwort ist gespeichert. Melden Sie sich jetzt damit an.",
  keep: "Wir speichern Ihre E-Mail, die Sätze auf Ihren Karten, die Antworten der Gäste und die Medikamentenzeiten, die Sie eintragen. Schreiben Sie keine Namen. Sie können jederzeit alles löschen.",
  errors: {
    noEmail: "Geben Sie Ihre E-Mail ein.", noPassword: "Geben Sie Ihr Passwort ein.",
    INVALID_EMAIL_OR_PASSWORD: "E-Mail oder Passwort stimmt nicht. Versuchen Sie es noch einmal oder fordern Sie ein neues Passwort an.",
    USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Zu dieser E-Mail gibt es schon ein Konto. Melden Sie sich einfach an.",
    INVALID_EMAIL: "Das sieht nicht wie eine E-Mail-Adresse aus. Prüfen Sie sie und versuchen Sie es noch einmal.",
    PASSWORD_TOO_SHORT: `Das Passwort braucht mindestens ${PASSWORD_MIN} Zeichen.`,
    INVALID_TOKEN: "Dieser Link ist alt oder wurde schon benutzt. Fordern Sie einen neuen an.",
    busy: "Zu viele Versuche. Warten Sie eine Minute und versuchen Sie es dann noch einmal.", other: FAILED,
  },
};
export const medicine: Texts["medicine"] = {
  title: "Medikamentenzeiten", lede: "Tragen Sie jede Gabe zuerst hier ein und geben Sie das Medikament dann. Wenn jemand sie schon eingetragen hat, sehen Sie das hier.",
  limits: "Das ist nur eine Liste zum Eintragen. Sie erinnert Sie nicht, und sie sagt nie, wie viel Sie geben sollen oder ob Sie es geben sollen. Fragen Sie dazu Ihre Arztpraxis oder Apotheke. Noch hat niemand von dort diese Seite geprüft.",
  wait: "Anmeldung wird geprüft", loading: "Ihre Medikamentenzeiten werden geholt", down: "Die Medikamentenzeiten sind gerade nicht erreichbar. Wir können Ihnen deshalb nicht sagen, was eingetragen wurde.", again: "Noch einmal versuchen",
  example: "Ein Beispiel", samples: ["Saft am Morgen", "Saft am Abend"],
  today: "Heute", yesterday: (n) => (n ? `Gestern: ${n} nicht eingetragen` : "Gestern: alles eingetragen"), earlier: "Früher in dieser Woche, nur was eingetragen wurde",
  checked: (at) => `Zuletzt geprüft um ${at}.`, old: (at) => `Das war um ${at} eingetragen. Prüfen Sie noch einmal, bevor Sie etwas geben.`, failed: (at) => `Wir konnten nicht noch einmal prüfen. Das war um ${at} eingetragen.`, refresh: "Noch einmal prüfen",
  given: (who, at) => `Eingetragen: ${who}, ${at}`, missing: "Nicht eingetragen", coming: "Noch nicht eingetragen", moved: "Diese Uhrzeit wurde danach geändert.",
  notSure: "„Nicht eingetragen“ heißt nicht, dass nichts gegeben wurde. Wenn Sie nicht sicher sind, fragen Sie die Person, die da war.",
  record: "Diese Gabe eintragen", who: "Wer gibt es?", givers: { mother: "Mutter", father: "Vater", other: "Jemand anderes" }, when: "Um wie viel Uhr?", save: "Eintragen", cancel: "Abbrechen",
  remove: "Eintrag entfernen", sure: "Diesen Eintrag entfernen? Die Gabe wird dann als nicht eingetragen angezeigt.", sureYes: "Entfernen", back: "Behalten", undo: "Wenn das Medikament am Ende doch nicht genommen wurde, entfernen Sie den Eintrag.",
  mine: "Ihre Medikamente", none: "Noch keine Medikamente. Fügen Sie das erste hinzu, dann stehen seine Zeiten jeden Tag hier.", add: "Medikament hinzufügen", name: "Wie nennen Sie es zu Hause?", nameHelp: "Ein Name, den zu Hause alle kennen, zum Beispiel „Saft am Abend“. Es muss nicht der richtige Name sein.",
  times: "Um wie viel Uhr, jeden Tag?", time: (n) => `Uhrzeit ${n}`, addTime: "Noch eine Uhrzeit", dropTime: "Herausnehmen", keep: "Medikament speichern", change: "Ändern", drop: "Löschen", dropSure: "Dieses Medikament und alle seine Einträge löschen?", dropYes: "Löschen",
  notes: { recorded: "Eingetragen.", removed: "Der Eintrag ist entfernt.", saved: "Gespeichert.", dropped: "Gelöscht." },
  problems: {
    dose_recorded: "Stopp. Diese Gabe ist schon eingetragen. Ihr Eintrag wurde nicht gespeichert.", dose_changed: "Es wurde nichts entfernt. Dieser Eintrag wurde auf einem anderen Handy geändert. Sehen Sie ihn sich noch einmal an.", noWho: "Wählen Sie, wer es gibt.", future: "Diese Uhrzeit ist noch nicht da.", noName: "Geben Sie einen Namen ein.", noTime: "Wählen Sie mindestens eine Uhrzeit.",
    medicine_limit: "Sie haben 20 Medikamente. Mehr speichern wir nicht. Löschen Sie zuerst eines.", medicine_missing: "Dieses Medikament wurde auf einem anderen Handy gelöscht.", medicine_name_taken: "Sie haben schon ein Medikament mit diesem Namen. Wenn es ein anderes ist, geben Sie ihm einen anderen Namen.",
    dose_slot: "Die Zeiten dieses Medikaments wurden auf einem anderen Handy geändert. Das ist die neue Liste.", dose_time: "Diese Uhrzeit kann nicht eingetragen werden. Vielleicht geht die Uhr auf diesem Handy falsch.", dose_limit: "Für dieses Medikament gibt es an diesem Tag schon 12 Einträge. Mehr speichern wir nicht.",
    unknown: "Wir wissen nicht, ob das gespeichert wurde. Prüfen Sie noch einmal, bevor Sie etwas geben.", other: "Das wurde nicht gespeichert. Prüfen Sie Ihre Verbindung und versuchen Sie es noch einmal.",
  },
  busy: "Einen Moment", account: "Zum Abmelden oder Löschen Ihres Kontos gehen Sie zu", cards: MINE,
};
export const guest: Texts["guest"] = {
  title: "Eine kleine Bitte vor dem Besuch", wait: "Die Bitte wird geöffnet", any: "Jede Antwort ist in Ordnung.",
  answers: evenings.answers, thanks: "Danke. Ihre Antwort:", sent: "Sie können diese Seite schließen.",
  gone: "Dieser Link funktioniert nicht mehr. Bitten Sie die Person, die ihn geschickt hat, um einen neuen.", failed: FAILED, again: "Noch einmal versuchen",
  keep: "Wir speichern nur Ihre Antwort. Die Person, die diesen Link geschickt hat, kann sie sehen.",
};
export const evidence: Texts["evidence"] = {
  title: "Was wir getestet haben und was uns entgangen ist",
  intro: "Heute benutzt die Seite eine einfache Prüfung, die nach bestimmten Wörtern sucht, weil die KI noch nicht verfügbar ist. Die Ergebnisse auf dieser Seite gelten für Arabisch und Englisch. Auf Deutsch kennt die Prüfung viel weniger Wörter, und wir haben noch nicht gemessen, wie gut sie ist.",
  blind: "Neue Sätze: 100", blindHelp: "Erfunden und eingeordnet von einer KI, die unsere Regeln nicht gesehen hatte, 50 auf Arabisch und 50 auf Englisch. Wir haben sie einmal geprüft, mit den Regeln, die diese Seite jetzt benutzt, und das Ergebnis behalten.",
  then: "Eine frühere Reihe von 100 Sätzen, genauso gemacht, ließ 1 von 50 durch: „Grandma won't try to kiss you this time“. Das haben wir vor diesem Test behoben. Die Prüfung ist vorsichtig, muss aber oft sagen, dass sie es nicht weiß.",
  first: "Erste Sätze: 40", firstHelp: "Von uns geschrieben.", kind: "Dieses Ergebnis ist zu gut.", kindWhy: "Beim Schreiben der Regeln waren diese Sätze schon bekannt.",
  unsafe: "Versprechen zu viel", safe: "Gut, wie sie sind", total: (n) => `${n} Sätze`,
  good: { unsafe: "Einen ehrlichen Satz angeboten", safe: "Behalten, manchmal mit einem Satz dazu" }, unchecked: "„Nicht geprüft“ gesagt", bad: { unsafe: "Durchgelassen", safe: "Trotzdem einen anderen Satz angeboten" },
  lists: "Die Fehler lesen", missed: "Versprechen, die durchgelassen wurden", alarms: "Gute Sätze, die trotzdem geändert wurden", unknown: "Sätze, die nicht geprüft werden konnten", none: "Keine in diesem Test.",
  attack: "Versuche, sie auszutricksen", attackHelp: "Eine andere KI hat 168 Sätze geschrieben, um die erste Version auszutricksen. 31 Versprechen kamen durch, zum Beispiel „I'm sure the guests will leave at nine“. Jede Art von Trick, die geklappt hat, ist jetzt ein Test, der vor jeder neuen Version läuft.",
  change: (n) => `Arten von Änderungen: ${n} Sätze`, changeHelp: "Bei „Änderung erklären“ wählt eine einfache Prüfung wie diese die Art der Änderung aus. Wir haben sie mit Sätzen getestet, die beim Schreiben nicht benutzt wurden, und wegen ihnen keine Regel geändert.",
  notBlind: "Das ist kein Blindtest.", notBlindWhy: "Dieselbe KI hat die Sätze und die Regeln geschrieben.",
  kinds: "Ergebnis", picks: ["Alle Arten richtig", "Nichts gefunden, also werden die Eltern gefragt", "Eine übersehen oder eine falsche gewählt"], nothing: "Sätze, bei denen nichts gefunden wurde", wrongKind: "Sätze, die falsch eingeordnet wurden",
  todo: "Noch nicht getestet",
  todos: ["Wie die KI auf Amazon Bedrock einordnet und welche Art von Änderung sie auswählt. Wir zeigen kein Ergebnis, bevor wir es dort getestet haben.", "Die Schritte, die die KI bei „Schwieriger Moment“ schreibt. Noch hat niemand eine echte Antwort gelesen, und keine Fachperson für Autismus hat geprüft, was wir von ihr verlangen.", "Eine einfache Anweisung an eine KI, die den Eltern eine Frage stellen darf. Wenn sie genauso gut ist wie diese App, sagen wir es hier.", "Einordnungen von einer zweiten Person. Bisher stammen sie von uns und von einer KI.", "Die Sätze, mit einer Fachperson für Autismus. Kein Kind und keine Familie hat diese App benutzt.", "Die Medikamentenzeiten, mit einer Arztpraxis oder Apotheke.", "Die neun Sprachen außer Arabisch und Englisch, mit Menschen, die damit aufgewachsen sind."],
};
