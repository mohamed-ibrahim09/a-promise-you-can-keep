/** Italian. An AI wrote this, and nobody who grew up with the language has read it yet. The parent and the child are both "tu", in words that fit a boy or a girl. */
import { PASSWORD_MIN } from "../core/limits";
import { any, stem } from "./match";
import type { Texts } from "./shape";

const SAVE = "Salva per dopo", MINE = "Le mie carte", FAILED = "Non ha funzionato. Controlla la connessione e riprova.";
const BEDROCK = "Quando l'IA è attiva, le tue parole vengono inviate ad Amazon Bedrock per essere classificate. Noi non le conserviamo.";
const BASIC = "Solo un controllo semplice. L'IA al momento non è disponibile, quindi cerchiamo solo alcune parole e ci sfuggiranno più cose.";

export const lines: Texts["lines"] = {
  endGuestsRoom: "Non so quando andranno via gli ospiti. Puoi salutare e andare in camera tua quando vuoi.",
  endRoom: "Non so quando finirà. Puoi andare in camera tua quando vuoi.",
  endGuestsTell: "Non so quando andranno via gli ospiti. Te lo dirò appena lo saprò.",
  endTell: "Non so quando finirà. Te lo dirò appena lo saprò.",
  noiseRoom: "Potrebbe esserci silenzio, oppure rumore. Se per te c'è troppo rumore, puoi andare in camera tua.",
  noiseOut: "Potrebbe esserci silenzio, oppure rumore. Se per te c'è troppo rumore, dimmelo o fammi un cenno, e usciremo insieme.",
  pain: "Non so se farà male. Sarò accanto a te.",
  touch: "Forse qualcuno vorrà abbracciarti o darti un bacio. Puoi dire di no. Sarò accanto a te.",
  wait: "Non so quanto tempo aspetteremo. Starò con te mentre aspettiamo.",
  back: "Non so a che ora sarà il ritorno. Te lo dirò appena lo saprò.",
  crowd: "Potrebbero esserci poche persone, oppure tante. Se per te sono troppe, dimmelo o fammi un cenno, e usciremo insieme.",
  liking: "Non so che cosa piacerà agli altri o che cosa vorranno fare. Puoi stare con me.",
  plan: "Il programma è questo: {plan}. Se il programma cambia, te lo dirò.",
  room: "Puoi andare in camera tua quando vuoi.",
  there: "Sarò con te.",
  tell: "Se qualcosa cambia, te lo dirò.",
  out: "Se vuoi uscire, dimmelo o fammi un cenno, e usciremo insieme.",
  askRoom: "La camera di tuo figlio o di tua figlia sarà libera tutto il tempo, e potrà andarci in qualsiasi momento?",
  askThere: "Starai accanto a tuo figlio o a tua figlia tutto il tempo?",
  askTell: "Puoi avvisare tuo figlio o tua figlia appena lo sai, e appena qualcosa cambia?",
  askOut: "Puoi uscire con tuo figlio o con tua figlia appena te lo chiede?",
  dinner: "La cena è alla stessa ora di tutti i giorni.",
  bed: "Il tuo letto e i tuoi giochi restano al loro posto.",
  hello: "Non devi salutare per forza.",
  noHugs: "Puoi dire di no agli abbracci.",
  feelings: "Va bene se questo cambiamento non ti piace. Puoi dirmelo o farmelo vedere.",
  notGoing: "C'è un posto dove andiamo di solito. Questa volta non ci andiamo.",
  goAgain: "Appena saprò quando ci torneremo, te lo dirò.",
  newPlace: "Questa volta andiamo in un posto diverso. Alcune cose lì potrebbero non essere uguali.",
  leaveWhen: "Non so di preciso quando andremo via. Te lo dirò appena lo saprò.",
  visitors: "Vengono delle persone a casa nostra. Potrebbe esserci silenzio, oppure rumore.",
  helloWave: "Puoi dire ciao, o salutare con la mano, o non fare nessuna delle due cose.",
  away: "Una persona che vedi di solito questa volta non ci sarà.",
  newPerson: "Ci sarà una persona nuova. Forse non la conosci ancora.",
  noTalk: "Non devi parlare subito con questa persona.",
  newTime: "Questa volta sarà in un momento diverso dal solito.",
  timeAgain: "Se l'orario cambia ancora, te lo dirò.",
  cancelled: "Avevamo un programma. Alla fine non si farà.",
  notYou: "Non è per qualcosa che hai fatto tu.",
  newPlan: "Se facciamo un nuovo programma, te lo dirò.",
  hand: "Puoi tenermi la mano.",
  askedQuiet: "Ho chiesto a uno degli ospiti di parlare a bassa voce.",
  askedNoHug: "Ho chiesto a uno degli ospiti di salutare senza abbracci e senza baci.",
  askedLeaving: "Ho chiesto a uno degli ospiti di avvisarci dieci minuti prima di andare via.",
  saidYes: "Ha detto di sì.",
  saidTry: "Ha detto che ci proverà.",
};
export const situations: Texts["situations"] = {
  NOT_GOING: "Non andare in un posto abituale", NEW_PLACE: "Andare in un posto diverso", VISITORS: "Vengono persone a trovarci", PERSON_AWAY: "Qualcuno non ci sarà",
  NEW_PERSON: "Una persona nuova", TIME_MOVED: "Un altro orario o giorno", CANCELLED: "Un programma annullato", APPOINTMENT: "Medico, dentista o taglio di capelli",
};
export const requests: Texts["requests"] = {
  QUIET: "Potresti parlare a bassa voce durante la visita?",
  NO_HUG: "Potresti salutare con la mano, senza abbracci e senza baci?",
  TELL_LEAVING: "Potresti avvisarci dieci minuti prima di andare via?",
};

const PERSON = "maestr[oa]|insegnante|professor|prof(?!\\p{L})|baby-?sitter|tata(?!\\p{L})|bambin[oa]|compagn[oa]|autista|dottor|dentista|educat|signor|vicin[oa]|allenat|terapista|persona";
const USUAL = "scuola|asilo|casa(?!\\p{L})(?! d)|letto|bagno|lavoro|dottor|medic|dentist|pediatr|oculist|parrucchier|barbier|ospedal|clinic|logopedist|terapi|lezione|\\p{Nd}";
const COUNT = "\\p{Nd}|una(?!\\p{L})|due|tre(?!\\p{L})|quattro|cinque|sei|sette|otto|nove|dieci|undici|dodici|luned|marted|mercoled|gioved|venerd|sabato|domenica";
export const words: Texts["words"] = {
  promise: "(?:(?:te|ve|ti|vi) )?(?:lo )?(?:prometto|giuro|assicuro|garantisco|promettiamo|assicuriamo)(?!\\p{L})(?: che(?!\\p{L}))?|ti do la mia parola(?: che(?!\\p{L}))?|(?:sono|siamo) (?:sicur|cert|convint)[oaie] che(?!\\p{L})|(?:so|credo|penso) che(?!\\p{L})|promesso|parola d'onore",
  join: "e|ed|ma|poi|però|quindi|allora",
  kinds: [
    ["PAIN", stem("fa\\p{L}* (?:[^\\s,]+ ){0,2}male(?!\\p{L})|dolor|dolere|duole|puntura|vaccin|ago(?!\\p{L})|aghi(?!\\p{L})|sangue|bruci|(?:sent\\p{L}*|accorg\\p{L}*) (?:\\p{L}+ )?(?:niente|nulla)")],
    ["TOUCH", stem("abbracc|baci|bacer|bacett|tocc(?:are|arti|her[aà]|heranno|ano)(?!\\p{L})|pizzicott|solletic|(?:dar\\p{L}*|string\\p{L}*) la mano|in braccio")],
    ["WAIT", stem("(?<!ti )aspett(?!arti(?!\\p{L}))|attes[ae](?!\\p{L})|attend|coda(?!\\p{L})|fila(?!\\p{L})|tocca (?:\\p{L}+ )?a (?:noi|te)(?!\\p{L})|(?:nostro|tuo) turno")],
    ["CROWD", stem("(?:tant|molt|poc|tropp|parecch)\\p{L}* (?:gente|persone|bambini|ospiti)|(?:c'è|ci sarà|nessuna|senza) gente|(?:c'è|ci sarà|sarà) nessuno|folla|affollat|pien[oa](?!\\p{L})|vuot[oa](?!\\p{L})")],
    ["NOISE", stem("rumor|silenzi|(?<!sta'? |stai |resta )tranquill|calm[oa](?!\\p{L})|url(?:a|ano|are|er\\p{L}+|o|i)(?!\\p{L})|grid(?:a|ano|are|er\\p{L}+|o|i)(?!\\p{L})|voc[ei](?!\\p{L})|sottovoce|musica|parl\\p{L}* (?:\\p{L}+ ){0,2}(?:forte|piano)|zitt|baccano|chiass|botti(?!\\p{L})|fuochi d'artificio|volume")],
    ["END", stem("(?:rest(?:a|ano|er\\p{L}+)|riman(?:e|gono)|rimarr\\p{L}+|si ferm\\p{L}+) (?:\\p{L}+ )?(?:solo|soltanto|fino|poco|molto|a lungo)(?!\\p{L})|(?:and\\p{L}*|va|vai|vanno|vada|vado) (?:\\p{L}+ )?via(?!\\p{L})|(?:se|me|ce) ne (?:va|vanno|and\\p{L}+)(?!\\p{L})|andarsene|andarcene|fini(?:r|sc|to|ta|ti|te|am)|fine(?!\\p{L})(?! settimana)|termin|dur(?:a|are|er[aà]|eranno|ano)(?!\\p{L})|part(?:e|ono|ir\\p{L}+)(?!\\p{L})(?! (?:in|per)(?!\\p{L}))|esc(?:e|ono)(?!\\p{L})|uscir\\p{L}+|smett|chiud")],
    ["RETURN", stem("(?:ri)?torn(?:a|ano|are|er\\p{L}+|iamo|o)(?!\\p{L})|rientr|sar(?:à|anno) (?:\\p{L}+ )?(?:qui|qua|lì|là|a casa|di ritorno)(?!\\p{L})")],
    ["LIKING", stem("piac|ador|divert|simpatic|gentil|content|felic|gioc\\p{L}* con te(?!\\p{L})|vorr(?:à|anno)(?!\\p{L})|brav[oaie](?!\\p{L})")],
    ["PLAN", stem("vien[ei](?!\\p{L})|vengono|verr(?:à|anno)(?!\\p{L})|venire|arriv|appuntamento|visita(?!\\p{L})|previst|inizi|cominc|apr(?:e|ir\\p{L}*)(?!\\p{L})")],
  ],
  self: /^(?:(?:domani|oggi|stasera|stamattina|(?:dopo|prima)[^,]{1,30}),? )?(?:non )?(?:(?:io|noi|mi|me|ci|ce|ti|te|lo|la|ve|ne|vi) )*(?:vado|sto|faccio|posso|ho|abbiamo|siamo|sono|\p{L}+(?:rò|remo|iamo))(?!\p{L})/iu,
  doubt: stem("forse|probabilmente|magari|di solito|normalmente|in teoria|può darsi|potrebb|(?:ha|hanno) detto|dic(?:e|ono) che|prover|cercher|spero|speriamo|se tutto va bene|(?<!non )(?:può|possono)(?!\\p{L})|non so|non sono sicur"),
  unsure: /non so(?: (?:ancora|bene))*(?: (?:quando|se|che|quanto|a che ora)(?!\p{L}))?|non (?:sono|siamo) sicur[oaie](?: (?:che|di|se)(?!\p{L}))?|sper(?:o|iamo)(?: che(?!\p{L}))?/iu,
  guests: stem("ospit[ei](?!\\p{L})|invitat|visitator"),
  love: "(?:(?:io|mamma|papà) )?ti (?:(?:voglio|vuole) (?:(?:tanto|tantissimo|un mondo di) )?bene|am[oa])(?: (?:tanto|tantissimo|sempre))?|(?:sono|sarò|sto|starò|resto|resterò) (?:sempre )?(?:con te|accanto a te|vicino a te)|sono (?:molto |tanto )?(?:fier|orgoglios)[oa] di te|non sono arrabbiat[oa] con te",
  may: "non (?:devi|sei obbligat[oa] a|è obbligatorio|serve|c'è bisogno di) (?:per forza )?(?:salutare|dire ciao|parlare|giocare|abbracciare|baciare|dare (?:baci|abbracci|un bacio|un abbraccio))(?: (?:nessuno|a nessuno|con nessuno|gli ospiti|agli ospiti|con loro))?(?: per forza)?|puoi dire (?:di )?no(?: (?:agli|ai|a un) (?:abbracci|baci|abbraccio|bacio))?(?: (?:e|o|né) (?:agli|ai|a un) (?:abbracci|baci|abbraccio|bacio))?",
  changes: {
    NOT_GOING: stem("non (?:ci )?(?:vado|vai|andiamo|andate|vanno|andr\\p{L}+|andare|va)(?!\\p{L})(?! (?:via|avanti|bene|male|d'accordo))|non si va(?!\\p{L})|(?:non c'è|non ci sarà|niente|senza) (?:la |l')?(?:scuola|asilo|lezione|allenamento|nuoto|calcio|terapia)|(?:scuola|asilo) (?:\\p{L}+ )?chius|(?:rest|riman)\\p{L}* a casa|sti?a(?:i|mo) a casa"),
    NEW_PLACE: any(stem(`(?<!non )(?<!non ci )(?:vado|va|vai|andiamo|andate|andr(?:ò|ai|à|emo)|andare) (?:tutti |tutte |domani |anche |poi )?(?:(?:da|dai|dal|dallo|dalla|dalle|dagli|al|allo|alla|ai|agli|in|nel|nello|nella|negli|sul|sullo|sulla) (?!${USUAL}|viaggio|ferie|vacanza)|(?:dall|all|nell|sull)'(?!${USUAL})|a (?!${USUAL}|\\p{L}+(?:are|ere|ire|arre|orre)(?!\\p{L})))`), stem("(?:andiamo|andremo|partiamo) (?:in|per) (?:viaggio|vacanza|ferie|un viaggio)|trasloc|hotel|albergo|aereo|aeroporto|dorm\\p{L}* (?:da|dai|dalla|fuori)|(?:nuov|altr|divers)[oa] (?:scuola|casa|classe|asilo|posto|appartamento)|(?:scuola|casa|classe|asilo|posto|appartamento) (?:nuov|divers)[oa]")),
    VISITORS: stem("ospit[ei](?!\\p{L})|invitat|visitator|(?:vien[ei]|vengono|verr(?:à|anno)|venire) (?:\\p{L}+ ){0,3}(?:a casa|da noi|a trovarci|a cena|a pranzo|a giocare|a dormire|a merenda)(?!\\p{L})|ci (?:viene|vengono|verr\\p{L}+) a trovare|idraulico|elettricista"),
    PERSON_AWAY: stem("assent|malat[oaie](?!\\p{L})|non (?:ci )?(?:sar(?:à|anno)|verr(?:à|anno)|viene|vengono|c'è)(?!\\p{L})(?! (?:la |l')?(?:scuola|asilo|lezione|allenamento|nuoto|calcio|terapia|bisogno))|(?:è|sarà|parte|partirà) (?:\\p{L}+ )?(?:in (?:viaggio|ferie|vacanza|ospedale)|per lavoro)|lavora fino a tardi"),
    NEW_PERSON: stem(`(?:nuov|altr|divers)[oa] (?:${PERSON})|(?:maestr[oa]|insegnante|baby-?sitter|bambin[oa]|compagn[oa]|persona|autista|dentista|educat\\p{L}+) (?:nuov|divers)[oa]|supplent|sostitut|qualcuno di (?:nuovo|diverso)|qualcun altro|baby-?sitter|neonat|fratellin|sorellin`),
    TIME_MOVED: stem(`più (?:tardi|presto)|prima del (?:solito|previsto)|in (?:ritardo|anticipo)|rimand|rinvi|spost(?:a|ia)|anticip|posticip|ritard|altr[oa] (?:giorno|ora|orario)(?!\\p{L})|(?:orario|ora) (?:\\p{L}+ )?(?:cambi|divers)|cambi\\p{L}* (?:l')?(?:orario|ora|giorno)(?!\\p{L})|invece (?:che |di |delle |del |della |dell'|alle |alla |l')*(?:${COUNT})`),
    CANCELLED: stem("annull|cancell|salta(?:to|ta)?(?!\\p{L})|non si (?:fa|farà|fanno|faranno|terrà)(?!\\p{L})|disdett|sospes"),
    APPOINTMENT: stem("dottor|medic[oi](?!\\p{L})|dentist|pediatr|oculist|parrucchier|barbier|tagli\\p{L}* (?:\\p{L}+ )?capelli|vaccin|puntura|ospedal|clinic|logopedist|prelievo|analisi del sangue|operazion|radiografi"),
  },
};
export const examples: Texts["examples"] = [
  { text: "Ti prometto che gli ospiti andranno via alle nove.", claims: [{ text: "gli ospiti andranno via alle nove", type: "END", controller: "other", certainty: "flat" }] },
  { text: "Il taglio di capelli non farà male.", claims: [{ text: "Il taglio di capelli non farà male", type: "PAIN", controller: "nobody", certainty: "flat" }] },
  { text: "La zia ha detto che proverà a parlare piano. Non devi salutare per forza.", claims: [
    { text: "La zia ha detto che proverà a parlare piano", type: "NOISE", controller: "other", certainty: "hedged" },
    { text: "Non devi salutare per forza", type: "COMFORT", controller: "parent", certainty: "flat" }] },
];
export const changeExamples: Texts["changeExamples"] = [
  { text: "Domani non andiamo a scuola. Andiamo dalla nonna.", situations: ["NOT_GOING", "NEW_PLACE"] },
  { text: "La tua maestra non ci sarà questa settimana. Verrà una maestra nuova.", situations: ["PERSON_AWAY", "NEW_PERSON"] },
  { text: "Dopo la scuola abbiamo un appuntamento dal dentista.", situations: ["APPOINTMENT"] },
];

export const heads: Texts["heads"] = { changes: "Che cosa cambia", stays: "Che cosa resta uguale", ends: "Quando finisce", choice: "Scegli tu" };
export const shell: Texts["shell"] = {
  name: "As Promised", nav: [["/", "Due serate"], ["/check", "Controlla una promessa"], ["/change", "Spiega un cambiamento"], ["/guidance", "Momento difficile"], ["/medicine", "Medicine"], ["/cards", MINE]], tested: "Che cosa abbiamo provato e che cosa ci è sfuggito",
  language: "Lingua", skip: "Vai al contenuto", menu: "Pagine",
  foot: "Queste frasi sono una bozza. Nessuno specialista di autismo le ha ancora riviste, e nessuna persona di madrelingua italiana ha riletto questa traduzione. Per favore, non usarle con un bambino o una bambina. Tutti i nomi e le storie sono inventati.",
};
export const evenings: Texts["evenings"] = {
  title: "Gli ospiti arrivano alle sette. Che cosa dici a tuo figlio o a tua figlia?",
  lede: "Prima che senta una promessa, controlla chi può mantenerla davvero.",
  typed: ["Ti prometto che ", "gli ospiti andranno via alle nove", "."], who: "Solo gli ospiti possono prometterlo.", offer: "Puoi dire questo, invece:",
  own: "Controlla una tua promessa", see: "Guarda le due serate",
  play: "Stessi ospiti. Due serate.", playHelp: "Scegli un orario e guarda quale frase è ancora vera.",
  a: "Se dici la prima frase", b: "Se dici la seconda frase",
  left: ["Nessuno sa ancora se è vero.", "Sono le nove. Gli ospiti parlano ancora.", "Non era vero. Yousef sta ancora aspettando."],
  right: ["La camera è pronta, quindi è già vero.", "Sono le nove. Yousef va su quando vuole.", "Ancora vero. Yousef è in camera sua."],
  state: { wait: "Non si sa ancora", strain: "Sta per rompersi", broken: "Rotta", holds: "Mantenuta" },
  point: "Gli ospiti hanno fatto la stessa cosa tutte e due le sere. Solo la tua frase era diversa.",
  askTitle: "E se lo chiedi prima a un ospite?",
  askHelp: "Puoi mandare a un ospite una richiesta gentile con un link. Tocca una risposta per vedere che cosa sentirebbe tuo figlio o tua figlia.",
  request: requests.QUIET,
  answers: { yes: "Sì", try: "Ci proverò", cant: "Questa volta non posso" }, card: "La carta per tuo figlio o tua figlia",
  same: "Qualunque cosa risponda l'ospite, tuo figlio o tua figlia può sempre andare in camera. Quella parte dipende da te.",
  why: "Yousef è un bambino inventato. Anche quando l'IA è attiva, non scrive mai una frase per tuo figlio o tua figlia. Tutte le nostre frasi sono state scritte prima. Tu ne scegli una, la cambi o usi le tue parole.",
};
export const people: Texts["people"] = { parent: "Sono", f: "la madre", m: "il padre", child: "Ho", girl: "una figlia", boy: "un figlio" };
export const questions: Texts["questions"] = { yes: "Sì", no: "No, o non lo so" };
export const missing: Texts["missing"] = { tab: "Pagina non trovata", title: "Questa pagina non esiste.", home: "Vai alla prima pagina" };

export const checker: Texts["checker"] = {
  title: "Che cosa vuoi promettere?", label: "Scrivilo come lo diresti", go: "Controlla", busy: "Controllo in corso", empty: "Prima scrivi una promessa.",
  left: (n) => (n >= 0 ? `Caratteri rimasti: ${n}` : `Caratteri in più: ${-n}. Prova con una o due promesse.`),
  sent: BEDROCK,
  try: "Oppure prova uno di questi", again: "Controlla qualcos'altro", result: "Che cosa abbiamo trovato",
  mode: { example: "È un esempio salvato, quindi l'IA non è stata usata.", ai: "L'IA ha solo classificato le tue parole. Non ha scritto nessuna frase qui.", basic: BASIC },
  who: { other: "Lo decide un'altra persona, quindi solo quella persona può prometterlo.", nobody: "Nessuno può averne la certezza.", parent: "Lo decidi tu, quindi puoi prometterlo." },
  maybe: "Questa frase è sincera su quello che non si sa. Le manca ancora qualcosa su cui tuo figlio o tua figlia possa contare.",
  comfort: "Puoi dirlo così com'è.", unchecked: "Non controllato. Non abbiamo capito che cosa dice.",
  decides: "Chi lo decide?", me: "Io", someone: "Un'altra persona", nobodyKnows: "Nessuno può saperlo", notYours: "Allora è meglio non prometterlo.",
  ask: "Per proporti una frase, dobbiamo sapere che cosa è vero questa volta. Basta un sì.", askOne: "Per proporti una frase, dobbiamo sapere che cosa è vero questa volta.",
  none: "Se niente di questo è vero, non abbiamo una frase per questa promessa. Va bene anche non farla.", dropped: "Abbiamo tolto la tua frase, perché serviva che questo fosse vero.",
  offer: "Puoi dire:", ownOffer: "Le tue parole. Non controllate.", edit: "Cambia le parole", editLabel: "La tua versione", edited: "Hai cambiato questa frase, quindi non è stata controllata.", undo: "Torna alla nostra versione",
  use: "Usa questa frase", used: "Sulla carta", out: "Togli",
  tray: "La carta per tuo figlio o tua figlia", trayEmpty: "Ancora niente. Usa una frase qui sopra, o aggiungi qualcosa di sicuro.", cards: "Mostra la carta", save: SAVE, fresh: "Inizia una carta vuota", saveHelp: `La trovi in «${MINE}». Serve un account.`, kept: `Questa carta è già salvata in «${MINE}».`,
};
export const childCards: Texts["childCards"] = { changed: "Questo è cambiato", old: "Che cosa ho detto prima", now: "Che cosa dico adesso", same: "Ancora uguale", read: "Ascolta", stop: "Ferma", noVoice: "Questo dispositivo non può leggere ad alta voce. Leggete insieme.", back: "Indietro", next: "Avanti", done: "Finito", close: "Chiudi la carta", of: "di", draft: "Frasi in bozza. Per ora solo per adulti." };
export const addLine: Texts["addLine"] = {
  title: "Aggiungi quello che è sicuro questa volta", starters: "Tocca solo quello che è vero. Queste frasi dipendono da te e da nessun altro.", write: "Scrivi una frase tua", where: "Dove va?", line: "La tua frase", note: "Le tue parole non vengono controllate.",
  add: "Aggiungi questa frase", warn: "Sembra qualcosa che decidono altre persone. Prima controllala come promessa, o cambia le parole.", anyway: "Aggiungila comunque", cancel: "Annulla",
};
export const change: Texts["change"] = {
  title: "Che cosa sta per cambiare?", label: "Descrivi il cambiamento con parole tue", go: "Crea le carte", busy: "Un momento", empty: "Prima descrivi il cambiamento.",
  left: (n) => (n >= 0 ? `Caratteri rimasti: ${n}` : `Caratteri in più: ${-n}. Prova con un cambiamento alla volta.`),
  sent: BEDROCK,
  try: "Oppure prova uno di questi", result: "Carte per questo cambiamento", again: "Modifica quello che ho scritto", fresh: "Spiega un altro cambiamento", toCards: "Torna alle carte",
  mode: { example: "È un esempio salvato, quindi l'IA non è stata usata.", ai: "L'IA ha solo scelto il tipo di cambiamento. Non ha scritto nessuna frase qui.", basic: BASIC },
  kinds: "Tipo di cambiamento", fix: "Non è giusto? Cambialo", unknown: "Non abbiamo capito che tipo di cambiamento è. Scegli quello giusto, o scrivi le tue frasi qui sotto.",
  ask: "Alcune carte promettono qualcosa, quindi dobbiamo sapere che cosa è vero questa volta.", waiting: (n) => `Carte che aspettano ancora un sì: ${n}`,
  review: "Leggi ogni carta prima di tuo figlio o di tua figlia.", own: "Le tue parole. Non controllate.",
  notOwn: "Non abbiamo messo le tue parole, perché dicono qualcosa che nessun programma può decidere.", toCheck: "Controllale come promessa",
  edit: "Cambia le parole", editLabel: "La tua versione", edited: "Hai cambiato questa frase, quindi non è stata controllata.", undo: "Torna alla nostra versione", out: "Togli", back: "Rimetti",
  cards: "Mostra la carta", save: SAVE, saveHelp: `La trovi in «${MINE}». Serve un account.`, kept: `Questa carta è già salvata in «${MINE}».`,
};
export const guidance: Texts["guidance"] = {
  title: "Che cosa sta succedendo?", lede: "Quando tutto diventa difficile, fuori o a casa, scrivi che cosa sta succedendo. Un'IA ti scrive pochi passi brevi.",
  danger: "Se qualcuno è in pericolo, chiama prima il numero di emergenza del tuo Paese.",
  label: "Con parole tue: dove sei e che cosa fa tuo figlio o tua figlia", go: "Ricevi i passi", busy: "I passi stanno arrivando", empty: "Prima scrivi che cosa sta succedendo.",
  left: (n) => (n >= 0 ? `Caratteri rimasti: ${n}` : `Caratteri in più: ${-n}.`),
  about: "Su tuo figlio o tua figlia, se vuoi", calms: "Che cosa aiuta a ritrovare la calma?", upsets: "Che cosa rende tutto più difficile?", keep: "Tieni queste due risposte su questo dispositivo",
  sent: "Quello che scrivi qui viene inviato ad Amazon Bedrock perché l'IA possa rispondere. Noi non lo conserviamo. Per favore, non scrivere nomi.",
  none: {
    off: "L'IA non è disponibile adesso, quindi questa pagina non può rispondere. Al suo posto non mettiamo una risposta già pronta.",
    danger: "Qualcuno potrebbe essere in pericolo. Chiama adesso il numero di emergenza del tuo Paese, o chiedi a una persona vicina di chiamare. Puoi tornare qui più tardi.",
    doctor: "Questa domanda è per il medico di tuo figlio o tua figlia, o per un farmacista. Questa pagina non risponde su medicine, cure o diagnosi.",
    outside: "Questa pagina aiuta solo in un momento difficile con tuo figlio o tua figlia. Scrivi dove sei e che cosa sta facendo.",
    unsafe: "La risposta dell'IA non ha superato il nostro controllo, quindi non la mostriamo. Prova a dirlo in un altro modo.",
  },
  result: "Che cosa puoi fare adesso", people: "Per le persone intorno", later: "Quando c'è più calma",
  by: "Un'IA ha scritto questi passi per te. Può sbagliare, e questo non è un piano di cura. Nessuno conosce tuo figlio o tua figlia meglio di te, quindi salta quello che non va bene.",
  say: "Vuoi dire qualcosa a tuo figlio o a tua figlia? Controlla prima la frase.", again: "Modifica quello che ho scritto", fresh: "Un altro momento",
};
export const cards: Texts["cards"] = {
  title: MINE, wait: "Controllo dell'accesso", loading: "Carichiamo le tue carte", waiting: "Queste frasi saranno salvate:", dontSave: "Non salvarle", unsaved: "Queste frasi non sono ancora salvate:", saveThese: "Salvale",
  down: "Le carte salvate non sono raggiungibili in questo momento. Puoi comunque controllare una promessa.", again: "Riprova",
  empty: `Ancora nessuna carta. Controlla una promessa, usa una frase, poi premi «${SAVE}».`, check: "Controlla una promessa",
  notes: { saved: "Salvato.", changed: "Modificato.", removed: "Eliminato.", out: "Non hai più l'accesso aperto.", gone: "Il tuo account e tutto quello che conteneva sono stati eliminati." },
  seen: "Già mostrata. Se la cambi, tuo figlio o tua figlia vedrà che cosa è diverso.", notSeen: "Non ancora mostrata.", newer: "Nuova versione. Inizia con quello che è cambiato.",
  still: "È vero questa volta?", blocked: "Una frase qui ha bisogno che questo sia vero. Cambia la carta prima di mostrarla.", first: "Prima rispondi alla domanda.",
  show: "Mostra la carta", change: "Cambia la carta", remove: "Elimina", sure: "Eliminare questa carta per sempre?", sureYes: "Eliminala", back: "Tienila",
  editHelp: "Non controlliamo le tue modifiche, quindi rileggile bene.", editSeen: "Tuo figlio o tua figlia ha già visto la vecchia versione, quindi questa sarà nuova. Inizierà con quello che è cambiato.",
  keepAsking: "Continua a chiedermelo prima di mostrarla:", drop: "Togli", pending: "La tua nuova frase non è ancora aggiunta. Prima aggiungila o annullala.", save: "Salva le modifiche", cancel: "Annulla", choice: `Tieni almeno una frase sotto «${heads.choice}».`, needLine: "Una carta ha bisogno di almeno una frase.",
  out: "Esci", account: "Elimina il mio account", accountSure: "Questo elimina per sempre il tuo account, tutte le carte, tutti i link per gli ospiti e tutte le medicine annotate.", accountYes: "Elimina tutto", accountBack: "Tieni il mio account",
  problems: { card_stale: "Questa carta è stata cambiata su un altro schermo. Questa è la versione più recente.", card_limit: "Hai 40 carte, che è il massimo. Prima eliminane una.", card_full: "Questa carta è stata cambiata 25 volte, che è il massimo. Creane una nuova.", card_big: "Queste frasi sono troppo lunghe per una carta sola. Accorciale, o usa due carte.", other: FAILED },
};
export const asks: Texts["asks"] = {
  title: "Chiedi a un ospite", help: "Manda una richiesta gentile. L'ospite vede solo la richiesta e risponde con un tocco. Nella pagina non c'è niente su tuo figlio o tua figlia.",
  which: "Che cosa vuoi chiedere?", inLang: "Lingua del link", make: "Crea un link", copy: "Copia il link", copied: "Copiato", share: "Condividi", linkIs: "Il tuo link",
  once: "Copialo adesso. Non conserviamo il link, quindi si vede una volta sola. Funziona per 3 giorni.", failed: FAILED, limit: "Hai 10 link aperti, che è il massimo. Prima eliminane uno.",
  answers: { yes: "Ha detto di sì.", try: "Ha detto che ci proverà.", cant: "Questa volta non può." }, waiting: "Ancora nessuna risposta.", old: "Nessuna risposta, e il link è scaduto.", refresh: "Guarda se ci sono risposte",
  line: "Crea una frase per la carta", remove: "Elimina", back: "Chiudi", need: "Che cosa è vero questa volta?", hear: "Tuo figlio o tua figlia sentirebbe:", to: "Mettila su", fresh: "Una carta nuova", add: "Aggiungi alla carta",
  same: "Qualunque cosa risponda l'ospite, la parte su cui tuo figlio o tua figlia può contare dipende da te.",
};
export const signIn: Texts["signIn"] = {
  in: "Accedi", up: "Crea un account", forgot: "Hai dimenticato la password?", email: "Email", password: "Password", newPassword: "Nuova password",
  hint: `Almeno ${PASSWORD_MIN} caratteri.`, toUp: "Prima volta qui? Crea un account", toIn: "Hai già un account? Accedi", busy: "Un momento",
  send: "Mandami un link", sent: "Se quell'indirizzo ha un account, sta arrivando un link per scegliere una nuova password. Guarda anche nella posta indesiderata.",
  set: "Salva la nuova password", isSet: "La tua nuova password è salvata. Ora accedi con quella.",
  keep: "Conserviamo la tua email, le frasi delle carte che salvi, le risposte degli ospiti e gli orari delle medicine che annoti. Non scrivere nomi. Puoi eliminare tutto in qualsiasi momento.",
  errors: {
    noEmail: "Scrivi la tua email.", noPassword: "Scrivi la tua password.",
    INVALID_EMAIL_OR_PASSWORD: "L'email o la password non è giusta. Riprova, o chiedi una nuova password.",
    USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Questa email ha già un account. Accedi.",
    INVALID_EMAIL: "Non sembra un indirizzo email. Controllalo e riprova.",
    PASSWORD_TOO_SHORT: `La password deve avere almeno ${PASSWORD_MIN} caratteri.`,
    INVALID_TOKEN: "Questo link è vecchio o già usato. Chiedine uno nuovo.",
    busy: "Troppi tentativi. Aspetta un minuto, poi riprova.", other: FAILED,
  },
};
export const medicine: Texts["medicine"] = {
  title: "Orari delle medicine", lede: "Prima annota qui ogni dose, poi dalla. Se qualcuno l'ha già annotata, lo vedrai qui.",
  limits: "Questo è solo un registro. Non ti avvisa, e non dice mai quanto darne o se darla. Chiedilo al tuo medico o al farmacista. Nessuno di loro ha ancora rivisto questa pagina.",
  wait: "Controllo dell'accesso", loading: "Carichiamo gli orari delle medicine", down: "Gli orari delle medicine non sono raggiungibili in questo momento, quindi non possiamo dirti che cosa è stato annotato.", again: "Riprova",
  example: "Un esempio", samples: ["Sciroppo del mattino", "Sciroppo della sera"],
  today: "Oggi", yesterday: (n) => (n ? `Ieri: ${n} non annotate` : "Ieri: tutto annotato"), earlier: "Prima, questa settimana: solo quello che è stato annotato",
  checked: (at) => `Ultimo controllo alle ${at}.`, old: (at) => `Questo è quello che era annotato alle ${at}. Controlla di nuovo prima di dare qualsiasi cosa.`, failed: (at) => `Non siamo riusciti a controllare di nuovo. Questo è quello che era annotato alle ${at}.`, refresh: "Controlla di nuovo",
  given: (who, at) => `Annotata: ${who}, ${at}`, missing: "Non annotata", coming: "Non ancora annotata", moved: "Questo orario è stato cambiato dopo.",
  notSure: "«Non annotata» non vuol dire che non è stata data. In caso di dubbio, chiedi a chi c'era.",
  record: "Annota questa dose", who: "Chi la dà?", givers: { mother: "La madre", father: "Il padre", other: "Un'altra persona" }, when: "A che ora?", save: "Annotala", cancel: "Annulla",
  remove: "Togli l'annotazione", sure: "Togliere questa annotazione? La dose risulterà non annotata.", sureYes: "Toglila", back: "Tienila", undo: "Se alla fine la dose non è stata presa, togli l'annotazione.",
  mine: "Le tue medicine", none: "Ancora nessuna medicina. Aggiungi la prima, e i suoi orari appariranno qui ogni giorno.", add: "Aggiungi una medicina", name: "Come la chiamate a casa?", nameHelp: "Un nome che tutti a casa conoscono, come «sciroppo della sera». Non deve essere quello vero.",
  times: "A che ora, ogni giorno?", time: (n) => `Orario ${n}`, addTime: "Un altro orario", dropTime: "Togli", keep: "Salva la medicina", change: "Cambia", drop: "Elimina", dropSure: "Eliminare questa medicina e tutte le sue annotazioni?", dropYes: "Eliminala",
  notes: { recorded: "Annotata.", removed: "L'annotazione è stata tolta.", saved: "Salvato.", dropped: "Eliminata." },
  problems: {
    dose_recorded: "Fermati. Questa dose è già annotata, quindi la tua non è stata salvata.", dose_changed: "Non è stato tolto niente. Questa annotazione è stata cambiata su un altro telefono, quindi guardala di nuovo.", noWho: "Scegli chi la dà.", future: "Quell'ora non è ancora arrivata.", noName: "Dalle un nome.", noTime: "Scegli almeno un orario.",
    medicine_limit: "Hai 20 medicine, che è il massimo. Prima eliminane una.", medicine_missing: "Questa medicina è stata eliminata su un altro telefono.", medicine_name_taken: "Hai già una medicina con questo nome. Se è un'altra, dalle un nome diverso.",
    dose_slot: "Gli orari di questa medicina sono stati cambiati su un altro telefono. Questa è la nuova lista.", dose_time: "Quell'ora non si può annotare. Forse l'orologio di questo telefono è sbagliato.", dose_limit: "Questa medicina ha 12 annotazioni per questo giorno, che è il massimo.",
    unknown: "Non sappiamo se è stato salvato. Controlla di nuovo prima di dare qualsiasi cosa.", other: "Non è stato salvato. Controlla la connessione e riprova.",
  },
  busy: "Un momento", account: "Per uscire o eliminare il tuo account, vai a", cards: MINE,
};
export const guest: Texts["guest"] = {
  title: "Una piccola richiesta prima della visita", wait: "Apriamo la richiesta", any: "Qualsiasi risposta va bene.",
  answers: evenings.answers, thanks: "Grazie. La tua risposta:", sent: "Puoi chiudere questa pagina.",
  gone: "Questo link non funziona più. Chiedine uno nuovo a chi te l'ha mandato.", failed: FAILED, again: "Riprova",
  keep: "Salviamo solo la tua risposta. La vedrà chi ti ha mandato questo link.",
};
export const evidence: Texts["evidence"] = {
  title: "Che cosa abbiamo provato e che cosa ci è sfuggito",
  intro: "Oggi il sito usa un controllo semplice che cerca alcune parole, perché l'IA non è ancora disponibile. I risultati di questa pagina riguardano l'arabo e l'inglese. In italiano il controllo conosce molte meno parole, e non abbiamo ancora misurato come va.",
  blind: "Frasi nuove: 100", blindHelp: "Inventate e classificate da un'IA che non aveva visto le nostre regole, 50 in arabo e 50 in inglese. Le abbiamo provate una volta sola, con le regole che il sito usa adesso, e abbiamo tenuto il risultato.",
  then: "Un gruppo precedente di 100, fatto allo stesso modo, ne aveva lasciata passare 1 su 50: «Grandma won't try to kiss you this time». L'abbiamo corretto prima di questa prova. Il controllo è prudente, ma spesso deve dire che non lo sa.",
  first: "Prime frasi: 40", firstHelp: "Scritte da noi.", kind: "Questo risultato è troppo generoso.", kindWhy: "Chi ha scritto le regole aveva già visto queste frasi.",
  unsafe: "Promettono troppo", safe: "Vanno bene così", total: (n) => `${n} frasi`,
  good: { unsafe: "Ha proposto una frase sincera", safe: "Le ha tenute, a volte con una frase in più" }, unchecked: "Ha detto «non controllato»", bad: { unsafe: "Lasciate passare", safe: "Ha proposto comunque un'altra frase" },
  lists: "Leggi gli errori", missed: "Promesse che ha lasciato passare", alarms: "Frasi giuste che ha cambiato comunque", unknown: "Frasi che non ha potuto controllare", none: "Nessuna in questa prova.",
  attack: "Provare a ingannarlo", attackHelp: "Un'altra IA ha scritto 168 frasi per ingannare la prima versione. 31 promesse sono passate, per esempio «I'm sure the guests will leave at nine». Ogni tipo di trucco che ha funzionato ora è una prova che facciamo prima di ogni aggiornamento.",
  change: (n) => `Tipi di cambiamento: ${n} frasi`, changeHelp: "In «Spiega un cambiamento», un controllo semplice come questo sceglie il tipo di cambiamento. L'abbiamo provato su frasi non usate per scriverlo, e non abbiamo cambiato nessuna regola per causa loro.",
  notBlind: "Questa non è una prova alla cieca.", notBlindWhy: "La stessa IA ha scritto le frasi e le regole.",
  kinds: "Come è andato", picks: ["Tutti i tipi giusti", "Non ha trovato niente, quindi lo chiede al genitore", "Ne ha saltato uno, o ne ha scelto uno sbagliato"], nothing: "Frasi in cui non ha trovato niente", wrongKind: "Frasi in cui ha sbagliato",
  todo: "Non ancora provato",
  todos: ["Le etichette dell'IA e i tipi di cambiamento che sceglie, su Amazon Bedrock. Non mostriamo nessun risultato finché non l'abbiamo provata lì.", "I passi che l'IA scrive in «Momento difficile». Nessuno ha ancora letto una risposta vera, e nessuno specialista di autismo ha rivisto quello che le chiediamo.", "Una semplice istruzione a un'IA che può fare una domanda al genitore. Se va bene quanto questa app, lo diremo qui.", "Le etichette di una seconda persona. Per ora sono nostre e di un'IA.", "Le frasi, con uno specialista di autismo. Nessun bambino e nessuna famiglia ha usato questa app.", "Gli orari delle medicine, con un medico o un farmacista.", "Le nove lingue diverse dall'arabo e dall'inglese, con persone cresciute con quelle lingue."],
};
