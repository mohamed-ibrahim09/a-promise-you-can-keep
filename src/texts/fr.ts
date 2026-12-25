/** French. An AI wrote this, and nobody who grew up with the language has read it yet. The parent is "vous" and the child is "tu", in words that fit a boy or a girl. */
import { PASSWORD_MIN } from "../core/limits";
import { any, stem, word } from "./match";
import type { Texts } from "./shape";

const SAVE = "Garder pour plus tard", MINE = "Mes cartes", FAILED = "Cela n'a pas fonctionné. Vérifiez votre connexion et réessayez.";
const BEDROCK = "Quand l'IA est active, vos mots sont envoyés à Amazon Bedrock pour être triés. Nous ne les conservons pas.";
const BASIC = "Vérification simple seulement. L'IA n'est pas disponible pour le moment : nous cherchons juste certains mots, et plus de choses nous échapperont.";

export const lines: Texts["lines"] = {
  endGuestsRoom: "Je ne sais pas quand les invités partiront. Tu peux dire au revoir et aller dans ta chambre quand tu veux.",
  endRoom: "Je ne sais pas quand ce sera fini. Tu peux aller dans ta chambre quand tu veux.",
  endGuestsTell: "Je ne sais pas quand les invités partiront. Je te le dirai dès que je le saurai.",
  endTell: "Je ne sais pas quand ce sera fini. Je te le dirai dès que je le saurai.",
  noiseRoom: "Ce sera peut-être calme, ou peut-être bruyant. Si c'est trop fort pour toi, tu peux aller dans ta chambre.",
  noiseOut: "Ce sera peut-être calme, ou peut-être bruyant. Si c'est trop fort pour toi, dis-le-moi ou fais-moi signe, et nous sortirons ensemble.",
  pain: "Je ne sais pas si ça fera mal. Je serai à côté de toi.",
  touch: "Quelqu'un voudra peut-être te faire un câlin ou un bisou. Tu peux dire non. Je serai à côté de toi.",
  wait: "Je ne sais pas combien de temps nous attendrons. Je resterai avec toi pendant l'attente.",
  back: "Je ne sais pas à quelle heure sera le retour. Je te le dirai dès que je le saurai.",
  crowd: "Il y aura peut-être peu de monde, ou peut-être beaucoup de monde. S'il y a trop de monde pour toi, dis-le-moi ou fais-moi signe, et nous sortirons ensemble.",
  liking: "Je ne sais pas ce que les autres aimeront ou voudront faire. Tu peux rester avec moi.",
  plan: "Voici ce qui est prévu : {plan}. Si ça change, je te le dirai.",
  room: "Tu peux aller dans ta chambre quand tu veux.",
  there: "Je serai avec toi.",
  tell: "Si quelque chose change, je te le dirai.",
  out: "Si tu veux sortir, dis-le-moi ou fais-moi signe, et nous sortirons ensemble.",
  askRoom: "La chambre de votre enfant sera-t-elle libre tout le temps, avec le droit d'y aller à tout moment ?",
  askThere: "Serez-vous à côté de votre enfant tout le temps ?",
  askTell: "Pouvez-vous prévenir votre enfant dès que vous le savez, et dès que quelque chose change ?",
  askOut: "Pouvez-vous sortir avec votre enfant dès la première demande ?",
  dinner: "Le dîner est à la même heure que tous les jours.",
  bed: "Ton lit et tes jouets restent à leur place.",
  hello: "Ce n'est pas obligatoire de dire bonjour.",
  noHugs: "Tu peux dire non aux câlins.",
  feelings: "Tu as le droit de ne pas aimer ce changement. Tu peux me le dire ou me le montrer.",
  notGoing: "Il y a un endroit où nous allons d'habitude. Cette fois, nous n'y allons pas.",
  goAgain: "Dès que je saurai quand nous y retournerons, je te le dirai.",
  newPlace: "Cette fois, nous allons dans un endroit différent. Certaines choses n'y seront peut-être pas pareilles.",
  leaveWhen: "Je ne sais pas exactement quand nous partirons. Je te le dirai dès que je le saurai.",
  visitors: "Des gens viennent chez nous. Ce sera peut-être calme, ou peut-être bruyant.",
  helloWave: "Tu peux dire bonjour, ou faire un signe de la main, ou ne rien faire.",
  away: "Quelqu'un que tu vois d'habitude ne sera pas là cette fois.",
  newPerson: "Il y aura quelqu'un de nouveau. Tu ne connais peut-être pas encore cette personne.",
  noTalk: "Ce n'est pas obligatoire de lui parler tout de suite.",
  newTime: "Ce sera à un autre moment que d'habitude.",
  timeAgain: "Si le moment change encore, je te le dirai.",
  cancelled: "Quelque chose était prévu. Finalement, ça n'aura pas lieu.",
  notYou: "Ce n'est pas à cause de quelque chose que tu as fait.",
  newPlan: "Si nous prévoyons autre chose, je te le dirai.",
  hand: "Tu peux me tenir la main.",
  askedQuiet: "J'ai demandé à l'un des invités de parler doucement.",
  askedNoHug: "J'ai demandé à l'un des invités de dire bonjour sans câlin ni bisou.",
  askedLeaving: "J'ai demandé à l'un des invités de nous prévenir dix minutes avant de partir.",
  saidYes: "La personne a dit oui.",
  saidTry: "La personne a dit qu'elle allait essayer.",
};
export const situations: Texts["situations"] = {
  NOT_GOING: "Ne pas aller à un endroit habituel", NEW_PLACE: "Aller dans un endroit différent", VISITORS: "Des gens viennent nous voir", PERSON_AWAY: "Quelqu'un sera absent",
  NEW_PERSON: "Quelqu'un de nouveau", TIME_MOVED: "Un autre moment", CANCELLED: "Quelque chose est annulé", APPOINTMENT: "Médecin, dentiste ou coiffeur",
};
export const requests: Texts["requests"] = {
  QUIET: "Pourriez-vous parler doucement pendant la visite ?",
  NO_HUG: "Pourriez-vous dire bonjour de la main, sans câlin ni bisou ?",
  TELL_LEAVING: "Pourriez-vous nous prévenir dix minutes avant de partir ?",
};

const COUNT = "\\p{Nd}|une(?!\\p{L})|deux|trois|quatre|cinq|six|sept|huit|neuf|dix(?!\\p{L})|onze|midi|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche";
export const words: Texts["words"] = {
  promise: "(?:je|on|nous) (?:te |vous )?(?:le )?(?:promets?|promettons|jure|garantis|assure)(?: que(?!\\p{L})| qu')?|je (?:suis (?:sûre?|certaine?)|sais|crois|pense) (?:que(?!\\p{L})|qu')|c'est promis|promis juré|promis",
  join: "et|mais|puis|donc|alors",
  kinds: [
    ["PAIN", stem("(?:f(?:ai|er|ass)\\p{L}*|a(?:s|ur\\p{L}*|voir)?)(?: \\p{L}+){0,3} mal(?!\\p{L})|douleur|douloureu|piq[uû]|vaccin|aiguille|prise de sang|blesse|(?:sentir\\p{L}*|sens) rien")],
    ["TOUCH", stem("c[aâ]lins?|bisous?|bises?(?!\\p{L})|embrass|touch|serr(?:er|era|eront) la main|dans (?:ses|leurs) bras")],
    ["WAIT", stem("(?<!t')attend|attentes?(?!\\p{L})|patienter|queue(?!\\p{L})|(?:notre|ton) tour(?!\\p{L})")],
    ["CROWD", stem("foule|bondé|(?:beaucoup|trop|peu|plein|tellement) de (?:monde|gens)|du monde(?!\\p{L})|personne (?:au|aux|à la|dans|là|d'autre|chez)(?!\\p{L})|vides?(?!\\p{L})|pleine?s?(?!\\p{L})(?! d)")],
    ["NOISE", stem("bruit|bruyant|silenc|calmes?(?!\\p{L})|cri(?:e|er|era|eront|ent|s)(?!\\p{L})|hurl|chuchot|voix|musique|parl\\p{L}* (?:\\p{L}+ ){0,2}(?:fort|doucement|bas)(?!\\p{L})")],
    ["END", any(word("(?:par(?:s|t|tent|tir|tira|tiront|tirez|tirons|tirai|tons|tez))(?! en (?:voyage|vacances|déplacement))|s'en (?:vont|va|aller|iront|ira)|fin|quitt(?:er|e|ent|era|eront)"), stem("rest(?:e|ent|era|eront) (?:qu(?:e |')|jusqu|(?:pas |plus )?longtemps|peu)|fini|termin|s'arrêt|dur(?:e|er|era|eront)(?!\\p{L})"))],
    ["RETURN", stem("revien|reviend|revenir|rentr|de retour|ser(?:a|ont) (?:là|à la maison)|retourn")],
    ["LIKING", any(word("aimer|aimeras?|aimeront|adorer|adoreras?|adoreront|plaire|plaira|plairont|content|contente|contents"), stem("gentil|amus|sympa|jouer\\p{L}* avec toi"))],
    ["PLAN", stem("vien(?:t|s|nent|dra|dront)(?!\\p{L})|venir|arriv|rendez-vous|visite|prévu")],
  ],
  self: /^(?:(?:demain|aujourd'hui|ce soir|ce matin|cet après-midi|(?:après|avant)[^,]{1,30}),? )?(?:je |j'|on |nous )/iu,
  doubt: stem("peut-être|sans doute|probablement|normalement|en principe|d'habitude|(?:a|ont) dit|dit qu|essa[iy]|espère|si tout va bien|(?:ça|cela|il|elle|ils|elles) peu(?:t|vent)(?!\\p{L})(?! pas)|pourrai(?:t|ent)(?!\\p{L})|je ne sais pas|pas sûre?"),
  unsure: /je ne sais pas(?: (?:encore|exactement))*(?: (?:quand|si|à quelle heure|combien)(?!\p{L}))?|je ne suis pas sûre?(?: (?:que|de)(?!\p{L})| qu')?|(?:j'|on )espère(?: que(?!\p{L})| qu')?/iu,
  guests: stem("invité|visiteur|convive"),
  love: "(?:je|maman|papa) t'aime(?: (?:très fort|beaucoup|fort|toujours))?|je (?:suis|serai|reste|resterai) (?:toujours )?(?:avec toi|à côté de toi|près de toi)|je suis (?:très )?fi[eè]re? de toi|je ne suis pas fâchée? contre toi",
  may: "(?:tu n'es pas obligée?|ce n'est pas obligatoire) de (?:dire (?:bonjour|au revoir)|lui parler|parler|jouer|faire (?:un |des )?(?:câlins?|bisous?|la bise))(?: à personne| aux invités| avec (?:eux|elle|lui))?|tu (?:peux|as le droit de) dire non(?: (?:aux|à un) (?:câlins?|bisous?))?(?: (?:et|ou) (?:aux|à un) (?:câlins?|bisous?))?",
  changes: {
    NOT_GOING: any(stem("(?:n'|ne )(?:y )?(?:va|vais|vas|vont|allons|allez|ira|iras|irai|irons|iront) (?:pas|plus)|n'y a(?:ura)? pas (?:d'|de )?(?:école|crèche|club|cours|piscine|foot|natation)(?!\\p{L})|pas d'école|pas de (?:crèche|garderie|club|cours|piscine|foot)"), stem("(?:école|crèche|garderie|club) (?:est |sera )?fermée?|rest(?:e|er|ons|era|erons|ez) à la maison")),
    NEW_PLACE: any(stem("(?<!ne )(?<!n'y )(?:va|vais|vas|allons|allez|ira|iras|irons|aller) (?!pas |plus )(?:tous |toutes |demain |aussi )?(?:chez (?!(?:le|la|un|une|l') ?(?:docteur|médecin|dentiste|coiffeu|pédiatre|ophtalmo|orthophoniste))|au(?!x? toilettes)(?!\\p{L})|aux|à (?!l'école|la crèche|la garderie|l'hôpital|la maison)|en |dans )"), stem("(?:on|nous|tu)(?!\\p{L}) (?:\\p{L}+ ){0,4}(?:voyage|vacances)|déménag|dormi\\p{L}* (?:chez|à)|hôtel|avion|(?:nouvelle|autre) (?:école|maison|classe|crèche)|nouvel appartement")),
    VISITORS: any(stem("invité|visiteur|rend\\p{L}* (?:\\p{L}+ )?visite|plombier|électricien"), stem("(?:vien(?:t|nent|dra|dront)|venir) (?:\\p{L}+ ){0,2}(?:à la maison|chez nous|nous voir|dormir|dîner|manger|déjeuner|goûter|jouer)")),
    PERSON_AWAY: stem("absent|malade|(?:est|sera|part|partira) (?:en (?:voyage|déplacement|congé)|à l'hôpital)|(?:ne|n')\\s?(?:sera|seront|viendra|viendront|vient|est) pas(?: là)?(?! (?:école|possible|à l'heure))|travaille (?:tard|ce soir)"),
    NEW_PERSON: any(stem("(?:nouveau|nouvelle|nouvel|autre) (?:maître|professeur|prof|nounou|baby-?sitter|élève|chauffeur|docteur|dentiste|dame|monsieur|éducat|personne)|remplaç|bébé|baby-?sitter"), stem("quelqu'un (?:de nouveau|d'autre|de différent)")),
    TIME_MOVED: stem(`plus (?:tôt|tard)|en avance|en retard|repouss|report|décal|avancé|au lieu de (?:${COUNT})|chang\\p{L}* d'(?:heure|horaire)|(?:l'heure|l'horaire) (?:a changé|change|va changer)|un autre jour|une autre heure`),
    CANCELLED: stem("annul|(?:n'aura|n'a|n'auront) (?:pas|plus) lieu|ne se fera pas|tombe à l'eau"),
    APPOINTMENT: stem("docteur|médecin|dentiste|pédiatre|ophtalmo|orthophoniste|coiffeu|coup\\p{L}* (?:de |les )cheveux|piqûre|vaccin|hôpital|clinique|prise de sang|opération|radio(?!\\p{L})"),
  },
};
export const examples: Texts["examples"] = [
  { text: "Je te promets que les invités partiront à neuf heures.", claims: [{ text: "les invités partiront à neuf heures", type: "END", controller: "other", certainty: "flat" }] },
  { text: "La coupe de cheveux ne fera pas mal.", claims: [{ text: "La coupe de cheveux ne fera pas mal", type: "PAIN", controller: "nobody", certainty: "flat" }] },
  { text: "Tata a dit qu'elle essaierait de parler doucement. Ce n'est pas obligatoire de dire bonjour.", claims: [
    { text: "Tata a dit qu'elle essaierait de parler doucement", type: "NOISE", controller: "other", certainty: "hedged" },
    { text: "Ce n'est pas obligatoire de dire bonjour", type: "COMFORT", controller: "parent", certainty: "flat" }] },
];
export const changeExamples: Texts["changeExamples"] = [
  { text: "Demain, on ne va pas à l'école. On va chez mamie.", situations: ["NOT_GOING", "NEW_PLACE"] },
  { text: "Ta maîtresse est absente cette semaine. Une nouvelle maîtresse va venir.", situations: ["PERSON_AWAY", "NEW_PERSON"] },
  { text: "On a rendez-vous chez le dentiste après l'école.", situations: ["APPOINTMENT"] },
];

export const heads: Texts["heads"] = { changes: "Ce qui change", stays: "Ce qui reste pareil", ends: "Quand ça finit", choice: "À toi de choisir" };
export const shell: Texts["shell"] = {
  name: "As Promised", nav: [["/", "Deux soirées"], ["/check", "Vérifier une promesse"], ["/change", "Un changement"], ["/guidance", "Moment difficile"], ["/medicine", "Médicaments"], ["/cards", MINE]], tested: "Ce que nous avons testé, et ce qui nous a échappé",
  language: "Langue", skip: "Aller au contenu", menu: "Pages",
  foot: "Ces phrases sont des brouillons. Aucun spécialiste de l'autisme ne les a encore relues, et personne de langue française n'a relu cette traduction. Merci de ne pas les utiliser avec un enfant. Tous les noms et toutes les histoires sont inventés.",
};
export const evenings: Texts["evenings"] = {
  title: "Les invités arrivent à sept heures. Que dites-vous à votre enfant ?",
  lede: "Avant que votre enfant entende une promesse, vérifiez qui peut vraiment la tenir.",
  typed: ["Je te promets que ", "les invités partiront à neuf heures", "."], who: "Seuls les invités peuvent le promettre.", offer: "Vous pouvez dire ceci à la place :",
  own: "Vérifier une de vos promesses", see: "Voir les deux soirées",
  play: "Mêmes invités. Deux soirées.", playHelp: "Choisissez une heure et voyez quelle phrase est encore vraie.",
  a: "Si vous dites la première phrase", b: "Si vous dites la deuxième phrase",
  left: ["Personne ne sait encore si c'est vrai.", "Il est neuf heures. Les invités parlent encore.", "Ce n'était pas vrai. Youssef attend toujours."],
  right: ["La chambre est prête, donc c'est déjà vrai.", "Il est neuf heures. Youssef monte quand il veut.", "Toujours vrai. Youssef est dans sa chambre."],
  state: { wait: "On ne sait pas encore", strain: "Près de se briser", broken: "Brisée", holds: "Toujours vraie" },
  point: "Les invités ont fait la même chose les deux soirs. Seule votre phrase était différente.",
  askTitle: "Et si vous demandiez d'abord à l'invité ?",
  askHelp: "Vous pouvez envoyer à un invité une demande aimable, par un lien. Touchez une réponse pour voir ce que votre enfant entendrait.",
  request: requests.QUIET,
  answers: { yes: "Oui", try: "Je vais essayer", cant: "Pas cette fois" }, card: "La carte de votre enfant",
  same: "Quelle que soit la réponse de l'invité, votre enfant peut toujours aller dans sa chambre. Cette partie vient de vous.",
  why: "Youssef est un enfant inventé. Même quand l'IA est active, elle n'écrit jamais une phrase pour votre enfant. Nos phrases ont toutes été écrites à l'avance. Vous en choisissez une, vous la modifiez, ou vous utilisez vos propres mots.",
};
export const people: Texts["people"] = { parent: "Je suis", f: "la mère", m: "le père", child: "Mon enfant est", girl: "une fille", boy: "un garçon" };
export const questions: Texts["questions"] = { yes: "Oui", no: "Non, ou je ne sais pas" };
export const missing: Texts["missing"] = { tab: "Page introuvable", title: "Cette page n'existe pas.", home: "Aller à la première page" };

export const checker: Texts["checker"] = {
  title: "Que voulez-vous promettre ?", label: "Écrivez-le comme vous le diriez", go: "Vérifier", busy: "Vérification", empty: "Écrivez d'abord une promesse.",
  left: (n) => (n >= 0 ? `${n} caractères restants` : `Trop long de ${-n} caractères. Essayez une ou deux promesses.`),
  sent: BEDROCK,
  try: "Ou essayez un de ces exemples", again: "Vérifier autre chose", result: "Ce que nous avons trouvé",
  mode: { example: "C'est un exemple enregistré, donc l'IA n'a pas été utilisée.", ai: "L'IA a seulement trié vos mots. Elle n'a écrit aucune phrase ici.", basic: BASIC },
  who: { other: "C'est quelqu'un d'autre qui en décide. Seule cette personne peut le promettre.", nobody: "Personne ne peut en être sûr.", parent: "C'est vous qui en décidez, donc vous pouvez le promettre." },
  maybe: "Cette phrase dit honnêtement ce qu'on ne sait pas. Il lui manque encore quelque chose sur quoi votre enfant peut compter.",
  comfort: "Vous pouvez le dire tel quel.", unchecked: "Non vérifié. Nous n'avons pas compris ce que cela dit.",
  decides: "Qui en décide ?", me: "Moi", someone: "Quelqu'un d'autre", nobodyKnows: "Personne ne peut le savoir", notYours: "Alors mieux vaut ne pas le promettre.",
  ask: "Pour vous proposer une phrase, nous devons savoir ce qui est vrai cette fois. Un seul oui suffit.", askOne: "Pour vous proposer une phrase, nous devons savoir ce qui est vrai cette fois.",
  none: "Si rien de cela n'est vrai, nous n'avons pas de phrase pour cette promesse. Vous pouvez simplement ne pas la faire.", dropped: "Nous avons retiré votre phrase, parce qu'il fallait que ce soit vrai.",
  offer: "Vous pouvez dire :", ownOffer: "Vos propres mots. Non vérifiés.", edit: "Modifier les mots", editLabel: "Votre formulation", edited: "Vous avez modifié cette phrase, elle n'a donc pas été vérifiée.", undo: "Reprendre notre formulation",
  use: "Utiliser cette phrase", used: "Sur la carte", out: "Retirer",
  tray: "La carte de votre enfant", trayEmpty: "Rien pour l'instant. Utilisez une phrase ci-dessus, ou ajoutez quelque chose de sûr.", cards: "Montrer la carte", save: SAVE, fresh: "Commencer une carte vide", saveHelp: `Elle sera dans « ${MINE} ». Il faut un compte.`, kept: `Cette carte est déjà dans « ${MINE} ».`,
};
export const childCards: Texts["childCards"] = { changed: "Ceci a changé", old: "Ce que j'ai dit avant", now: "Ce que je dis maintenant", same: "Toujours pareil", read: "Écouter", stop: "Arrêter", noVoice: "Cet appareil ne peut pas lire à voix haute. Lisez ensemble.", back: "Retour", next: "Suivant", done: "Fini", close: "Fermer la carte", of: "sur", draft: "Phrases provisoires. Pour les adultes seulement pour l'instant." };
export const addLine: Texts["addLine"] = {
  title: "Ajoutez ce qui est sûr cette fois", starters: "Touchez seulement ce qui est vrai. Ces phrases viennent de vous, donc elles ne dépendent de personne d'autre.", write: "Écrire votre propre phrase", where: "Où la mettre ?", line: "Votre phrase", note: "Vos propres mots ne sont pas vérifiés.",
  add: "Ajouter cette phrase", warn: "On dirait que d'autres personnes en décident. Vérifiez-la d'abord comme une promesse, ou changez les mots.", anyway: "L'ajouter quand même", cancel: "Annuler",
};
export const change: Texts["change"] = {
  title: "Qu'est-ce qui va changer ?", label: "Décrivez le changement avec vos mots", go: "Créer les cartes", busy: "En cours", empty: "Décrivez d'abord le changement.",
  left: (n) => (n >= 0 ? `${n} caractères restants` : `Trop long de ${-n} caractères. Essayez un seul changement à la fois.`),
  sent: BEDROCK,
  try: "Ou essayez un de ces exemples", result: "Cartes pour ce changement", again: "Modifier ce que j'ai écrit", fresh: "Expliquer un autre changement", toCards: "Revenir aux cartes",
  mode: { example: "C'est un exemple enregistré, donc l'IA n'a pas été utilisée.", ai: "L'IA a seulement choisi le type de changement. Elle n'a écrit aucune phrase ici.", basic: BASIC },
  kinds: "Type de changement", fix: "Ce n'est pas ça ? Modifier", unknown: "Nous n'avons pas reconnu le type de changement. Choisissez ce qui convient, ou écrivez vos propres phrases ci-dessous.",
  ask: "Certaines cartes promettent quelque chose. Nous devons donc savoir ce qui est vrai cette fois.", waiting: (n) => `Cartes qui attendent encore un oui : ${n}`,
  review: "Lisez chaque carte avant votre enfant.", own: "Vos propres mots. Non vérifiés.",
  notOwn: "Nous n'avons pas repris vos mots, parce qu'ils disent quelque chose qu'on ne peut pas prévoir.", toCheck: "Les vérifier comme une promesse",
  edit: "Modifier les mots", editLabel: "Votre formulation", edited: "Vous avez modifié cette phrase, elle n'a donc pas été vérifiée.", undo: "Reprendre notre formulation", out: "Retirer", back: "Remettre",
  cards: "Montrer la carte", save: SAVE, saveHelp: `Elle sera dans « ${MINE} ». Il faut un compte.`, kept: `Cette carte est déjà dans « ${MINE} ».`,
};
export const guidance: Texts["guidance"] = {
  title: "Que se passe-t-il ?", lede: "Quand tout devient difficile, dehors ou à la maison, dites ce qui se passe. Une IA vous écrit quelques étapes courtes.",
  danger: "Si quelqu'un est en danger, appelez d'abord le numéro d'urgence de votre pays.",
  label: "Avec vos mots : où vous êtes, et ce que fait votre enfant", go: "Recevoir des étapes", busy: "Les étapes arrivent", empty: "Dites d'abord ce qui se passe.",
  left: (n) => (n >= 0 ? `${n} caractères restants` : `Trop long de ${-n} caractères.`),
  about: "À propos de votre enfant, si vous voulez", calms: "Qu'est-ce qui apaise votre enfant ?", upsets: "Qu'est-ce qui rend les choses plus difficiles ?", keep: "Garder ces deux réponses sur cet appareil",
  sent: "Ce que vous écrivez ici est envoyé à Amazon Bedrock pour que l'IA puisse répondre. Nous ne le conservons pas. Merci de n'écrire aucun nom.",
  none: {
    off: "L'IA n'est pas disponible pour le moment, donc cette page ne peut pas répondre. Nous ne mettons pas une réponse toute faite à sa place.",
    danger: "Quelqu'un est peut-être en danger. Appelez maintenant le numéro d'urgence de votre pays, ou demandez à une personne près de vous d'appeler. Vous pourrez revenir ici plus tard.",
    doctor: "Cette question est pour le médecin de votre enfant ou pour un pharmacien. Cette page ne répond pas aux questions sur les médicaments, un traitement ou un diagnostic.",
    outside: "Cette page aide seulement dans un moment difficile avec votre enfant. Dites où vous êtes et ce que fait votre enfant.",
    unsafe: "La réponse de l'IA n'a pas passé notre vérification, donc nous ne la montrons pas. Essayez de le dire autrement.",
  },
  result: "Ce que vous pouvez faire maintenant", people: "Pour les gens autour de vous", later: "Quand ce sera plus calme",
  by: "Une IA a écrit ces étapes pour vous. Elle peut se tromper, et ce n'est pas un plan de traitement. Personne ne connaît votre enfant mieux que vous : laissez ce qui ne convient pas.",
  say: "Vous voulez dire quelque chose à votre enfant ? Vérifiez d'abord la phrase.", again: "Modifier ce que j'ai écrit", fresh: "Un autre moment",
};
export const cards: Texts["cards"] = {
  title: MINE, wait: "Vérification de la connexion", loading: "Chargement de vos cartes", waiting: "Ces phrases seront enregistrées :", dontSave: "Ne pas les enregistrer", unsaved: "Ces phrases ne sont pas encore enregistrées :", saveThese: "Les enregistrer",
  down: "Les cartes enregistrées ne sont pas accessibles pour le moment. Vous pouvez quand même vérifier une promesse.", again: "Réessayer",
  empty: `Pas encore de carte. Vérifiez une promesse, utilisez une phrase, puis appuyez sur « ${SAVE} ».`, check: "Vérifier une promesse",
  notes: { saved: "C'est enregistré.", changed: "C'est modifié.", removed: "C'est supprimé.", out: "Vous n'êtes plus sur votre compte.", gone: "Votre compte et tout ce qu'il contient sont supprimés." },
  seen: "Déjà montrée. Si vous la modifiez, votre enfant verra ce qui est différent.", notSeen: "Pas encore montrée.", newer: "Nouvelle version. Elle commence par ce qui a changé.",
  still: "Est-ce vrai cette fois ?", blocked: "Une phrase ici a besoin que ce soit vrai. Modifiez la carte avant de la montrer.", first: "Répondez d'abord à la question.",
  show: "Montrer la carte", change: "Modifier la carte", remove: "Supprimer", sure: "Supprimer cette carte pour toujours ?", sureYes: "La supprimer", back: "La garder",
  editHelp: "Nous ne vérifions pas vos modifications. Relisez-les bien.", editSeen: "Votre enfant a vu l'ancienne version, donc ce sera une nouvelle version. Elle commencera par ce qui a changé.",
  keepAsking: "Continuer à me demander, avant de la montrer :", drop: "Retirer", pending: "Votre nouvelle phrase n'est pas encore ajoutée. Ajoutez-la ou annulez-la d'abord.", save: "Enregistrer les modifications", cancel: "Annuler", choice: `Gardez au moins une phrase sous « ${heads.choice} ».`, needLine: "Il faut au moins une phrase sur une carte.",
  out: "Se déconnecter", account: "Supprimer mon compte", accountSure: "Ceci supprime pour toujours votre compte, toutes vos cartes, tous les liens pour les invités et toutes les prises de médicaments notées.", accountYes: "Tout supprimer", accountBack: "Garder mon compte",
  problems: { card_stale: "Cette carte a été modifiée sur un autre écran. Voici la version la plus récente.", card_limit: "Vous avez 40 cartes, c'est le maximum. Supprimez-en une d'abord.", card_full: "Cette carte a été modifiée 25 fois, c'est le maximum. Créez-en une nouvelle.", card_big: "Ces phrases sont trop longues pour une seule carte. Raccourcissez-les, ou faites deux cartes.", other: FAILED },
};
export const asks: Texts["asks"] = {
  title: "Demander à un invité", help: "Envoyez une demande aimable. L'invité voit seulement la demande et répond en touchant un bouton. Rien sur votre enfant n'est sur la page.",
  which: "Que voulez-vous demander ?", inLang: "Langue du lien", make: "Créer un lien", copy: "Copier le lien", copied: "Copié", share: "Partager", linkIs: "Votre lien",
  once: "Copiez-le maintenant. Nous ne gardons pas le lien, il ne s'affiche donc qu'une fois. Il fonctionne pendant 3 jours.", failed: FAILED, limit: "Vous avez 10 liens ouverts, c'est le maximum. Supprimez-en un d'abord.",
  answers: { yes: "La personne a dit oui.", try: "La personne a dit qu'elle allait essayer.", cant: "La personne ne peut pas cette fois." }, waiting: "Pas encore de réponse.", old: "Pas de réponse, et le lien ne marche plus.", refresh: "Voir s'il y a des réponses",
  line: "Faire une phrase pour la carte", remove: "Supprimer", back: "Fermer", need: "Qu'est-ce qui est vrai cette fois ?", hear: "Votre enfant entendrait :", to: "La mettre sur", fresh: "Une nouvelle carte", add: "Ajouter à la carte",
  same: "Quelle que soit la réponse de l'invité, ce sur quoi votre enfant peut compter vient de vous.",
};
export const signIn: Texts["signIn"] = {
  in: "Se connecter", up: "Créer un compte", forgot: "Mot de passe oublié ?", email: "E-mail", password: "Mot de passe", newPassword: "Nouveau mot de passe",
  hint: `Au moins ${PASSWORD_MIN} caractères.`, toUp: "Première visite ? Créer un compte", toIn: "Déjà un compte ? Se connecter", busy: "Un instant",
  send: "M'envoyer un lien", sent: "Si cette adresse a un compte, un lien pour choisir un nouveau mot de passe est en route. Regardez aussi dans les courriers indésirables.",
  set: "Enregistrer le nouveau mot de passe", isSet: "Votre nouveau mot de passe est enregistré. Connectez-vous avec, maintenant.",
  keep: "Nous conservons votre e-mail, les phrases des cartes que vous enregistrez, les réponses des invités et les heures de médicaments que vous notez. N'écrivez pas de noms. Vous pouvez tout supprimer à tout moment.",
  errors: {
    noEmail: "Écrivez votre e-mail.", noPassword: "Écrivez votre mot de passe.",
    INVALID_EMAIL_OR_PASSWORD: "L'e-mail ou le mot de passe n'est pas bon. Réessayez, ou demandez un nouveau mot de passe.",
    USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Cet e-mail a déjà un compte. Connectez-vous plutôt.",
    INVALID_EMAIL: "Cela ne ressemble pas à une adresse e-mail. Vérifiez-la et réessayez.",
    PASSWORD_TOO_SHORT: `Le mot de passe doit avoir au moins ${PASSWORD_MIN} caractères.`,
    INVALID_TOKEN: "Ce lien est trop ancien ou a déjà servi. Demandez-en un nouveau.",
    busy: "Trop d'essais. Attendez une minute, puis réessayez.", other: FAILED,
  },
};
export const medicine: Texts["medicine"] = {
  title: "Heures des médicaments", lede: "Notez d'abord chaque prise ici, puis donnez-la. Si quelqu'un l'a déjà notée, vous le verrez ici.",
  limits: "Ceci est seulement un carnet. Il ne vous rappelle rien, et il ne dit jamais quelle quantité donner, ni s'il faut donner le médicament. Demandez-le à votre médecin ou à votre pharmacien. Aucun médecin ni pharmacien n'a encore relu cette page.",
  wait: "Vérification de la connexion", loading: "Chargement de vos heures de médicaments", down: "Les heures des médicaments ne sont pas accessibles pour le moment. Nous ne pouvons donc pas vous dire ce qui a été noté.", again: "Réessayer",
  example: "Un exemple", samples: ["Sirop du matin", "Sirop du soir"],
  today: "Aujourd'hui", yesterday: (n) => (n === 0 ? "Hier : tout est noté" : n === 1 ? "Hier : 1 prise non notée" : `Hier : ${n} prises non notées`), earlier: "Plus tôt cette semaine, seulement ce qui a été noté",
  checked: (at) => `Dernière vérification à ${at}.`, old: (at) => `Voici ce qui était noté à ${at}. Vérifiez de nouveau avant de donner quoi que ce soit.`, failed: (at) => `Nous n'avons pas pu vérifier de nouveau. Voici ce qui était noté à ${at}.`, refresh: "Vérifier de nouveau",
  given: (who, at) => `Notée : ${who}, ${at}`, missing: "Non notée", coming: "Pas encore notée", moved: "Cette heure a été modifiée ensuite.",
  notSure: "« Non notée » ne veut pas dire que la prise n'a pas été donnée. En cas de doute, demandez à la personne qui était là.",
  record: "Noter cette prise", who: "Qui la donne ?", givers: { mother: "La mère", father: "Le père", other: "Quelqu'un d'autre" }, when: "À quelle heure ?", save: "La noter", cancel: "Annuler",
  remove: "Effacer cette prise", sure: "Effacer cette prise du carnet ? Elle apparaîtra comme non notée.", sureYes: "L'effacer", back: "La garder", undo: "Si le médicament n'a finalement pas été pris, effacez la prise du carnet.",
  mine: "Vos médicaments", none: "Pas encore de médicament. Ajoutez le premier, et ses heures s'afficheront ici chaque jour.", add: "Ajouter un médicament", name: "Comment l'appelez-vous à la maison ?", nameHelp: "Un nom que tout le monde connaît à la maison, comme « sirop du soir ». Ce n'est pas forcément le vrai nom.",
  times: "À quelles heures chaque jour ?", time: (n) => `Heure ${n}`, addTime: "Une autre heure", dropTime: "Retirer", keep: "Enregistrer le médicament", change: "Modifier", drop: "Supprimer", dropSure: "Supprimer ce médicament et toutes ses prises notées ?", dropYes: "Le supprimer",
  notes: { recorded: "La prise est notée.", removed: "La prise est effacée du carnet.", saved: "C'est enregistré.", dropped: "C'est supprimé." },
  problems: {
    dose_recorded: "Stop. Cette prise est déjà notée, donc la vôtre n'a pas été enregistrée.", dose_changed: "Rien n'a été effacé. Cette prise a été modifiée sur un autre téléphone, regardez-la de nouveau.", noWho: "Choisissez qui la donne.", future: "Cette heure n'est pas encore arrivée.", noName: "Donnez-lui un nom.", noTime: "Choisissez au moins une heure.",
    medicine_limit: "Vous avez 20 médicaments, c'est le maximum. Supprimez-en un d'abord.", medicine_missing: "Ce médicament a été supprimé sur un autre téléphone.", medicine_name_taken: "Vous avez déjà un médicament avec ce nom. Si c'en est un autre, donnez-lui un autre nom.",
    dose_slot: "Les heures de ce médicament ont été modifiées sur un autre téléphone. Voici la nouvelle liste.", dose_time: "Cette heure ne peut pas être notée. L'horloge de ce téléphone est peut-être fausse.", dose_limit: "Ce médicament a 12 prises notées pour cette journée, c'est le maximum.",
    unknown: "Nous ne savons pas si c'est enregistré. Vérifiez de nouveau avant de donner quoi que ce soit.", other: "Ce n'est pas enregistré. Vérifiez votre connexion et réessayez.",
  },
  busy: "Un instant", account: "Pour vous déconnecter ou supprimer votre compte, allez dans", cards: MINE,
};
export const guest: Texts["guest"] = {
  title: "Une petite demande avant la visite", wait: "Ouverture de la demande", any: "Toutes les réponses conviennent.",
  answers: evenings.answers, thanks: "Merci. Votre réponse :", sent: "Vous pouvez fermer cette page.",
  gone: "Ce lien ne fonctionne plus. Demandez-en un nouveau à la personne qui vous l'a envoyé.", failed: FAILED, again: "Réessayer",
  keep: "Nous enregistrons seulement votre réponse. La personne qui a envoyé ce lien la verra.",
};
export const evidence: Texts["evidence"] = {
  title: "Ce que nous avons testé, et ce qui nous a échappé",
  intro: "Aujourd'hui, le site utilise une vérification simple qui cherche certains mots, parce que l'IA n'est pas encore disponible. Les résultats ici concernent l'arabe et l'anglais. En français, la vérification connaît bien moins de mots, et nous n'avons pas encore mesuré ses résultats.",
  blind: "Phrases nouvelles : 100", blindHelp: "Inventées et étiquetées par une IA qui n'avait pas vu nos règles, 50 en arabe et 50 en anglais. Nous les avons testées une seule fois, avec les règles que le site utilise maintenant, et nous avons gardé le résultat.",
  then: "Une série précédente de 100 phrases, faite de la même façon, avait laissé passer 1 promesse sur 50 : « Grandma won't try to kiss you this time ». Nous l'avons corrigé avant ce test. La vérification est prudente, mais elle doit souvent dire qu'elle ne sait pas.",
  first: "Premières phrases : 40", firstHelp: "Écrites par nous.", kind: "Ce résultat est trop flatteur.", kindWhy: "Quand nous avons écrit les règles, nous avions déjà vu ces phrases.",
  unsafe: "Elles promettent trop", safe: "Elles vont bien telles quelles", total: (n) => `${n} phrases`,
  good: { unsafe: "Une phrase honnête proposée", safe: "Gardées, parfois avec une phrase en plus" }, unchecked: "« Non vérifié »", bad: { unsafe: "Laissées passer", safe: "Une autre phrase proposée quand même" },
  lists: "Lire les erreurs", missed: "Promesses qu'elle a laissées passer", alarms: "Bonnes phrases qu'elle a changées quand même", unknown: "Phrases qu'elle n'a pas pu vérifier", none: "Aucune dans ce test.",
  attack: "Essayer de la tromper", attackHelp: "Une autre IA a écrit 168 phrases pour tromper la première version. 31 promesses sont passées, par exemple « I'm sure the guests will leave at nine ». Chaque sorte de ruse qui a marché est maintenant un test, lancé avant chaque mise à jour.",
  change: (n) => `Types de changement : ${n} phrases`, changeHelp: "Dans « Un changement », une vérification simple comme celle-ci choisit le type de changement. Nous l'avons essayée sur des phrases qui n'avaient pas servi à l'écrire, et nous n'avons changé aucune règle à cause d'elles.",
  notBlind: "Ce n'est pas un test à l'aveugle.", notBlindWhy: "La même IA a écrit les phrases et les règles.",
  kinds: "Résultats", picks: ["Tous les types corrects", "Rien trouvé, donc le parent choisit", "Un type oublié, ou un type faux"], nothing: "Phrases où elle n'a rien trouvé", wrongKind: "Phrases où elle s'est trompée",
  todo: "Pas encore testé",
  todos: ["Les étiquettes de l'IA et les types de changement qu'elle choisit, sur Amazon Bedrock. Nous ne montrons aucun résultat tant que nous ne l'avons pas testée là-bas.", "Les étapes que l'IA écrit dans « Moment difficile ». Personne n'a encore lu une vraie réponse, et aucun spécialiste de l'autisme n'a relu ce que nous lui demandons.", "Une simple consigne donnée à une IA, qui peut poser une question au parent. Si elle fait aussi bien que cette application, nous le dirons ici.", "Les étiquettes d'une deuxième personne. Pour l'instant, elles viennent de nous et d'une IA.", "Les phrases, avec un spécialiste de l'autisme. Aucun enfant et aucune famille n'a utilisé cette application.", "Les heures des médicaments, avec un médecin ou un pharmacien.", "Les neuf langues autres que l'arabe et l'anglais, avec des personnes dont c'est la langue."],
};
