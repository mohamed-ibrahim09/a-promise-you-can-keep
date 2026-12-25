import { describe, expect, it } from "vitest";
import attacks from "../eval/attacks.json";
import blind from "../eval/blind.json";
import blind2 from "../eval/blind-2.json";
import changes from "../eval/changes.json";
import changesNew from "../eval/changes-new.json";
import changesNew2 from "../eval/changes-new-2.json";
import sentences from "../eval/sentences.json";
import { basicSituations } from "../src/ai/change-words";
import { canQuoteAsPlan } from "../src/ai/change";
import { basicClaims } from "../src/ai/keywords";
import { linesFor, SITUATIONS, type Situation } from "../src/core/changes";
import { checkCoverage } from "../src/core/coverage";
import { sayTo } from "../src/core/forms";
import { isAdded, LANGS, langOf, type Added } from "../src/core/langs";
import { decide } from "../src/core/rules";
import { SUPPORTS, type ClaimType, type Voice } from "../src/core/types";
import { STARTERS } from "../src/core/wording";
import { soundsUnsure } from "../src/core/words";
import * as texts from "../src/texts";

/** What a parent might type, written by the same AI that wrote the word lists. So these show that the rules work, not how good they are. */
type Kind = Exclude<ClaimType, "COMFORT" | "OTHER">;
interface Says { risky: Record<Kind, string[]>; /** An END and a NOISE promise in one sentence. */ two: string; fine: string[]; /** Something fine with a promise behind it. */ hidden: string[]; /** Honest about when guests leave, twice, and about pain, twice. */ unsure: string[]; weWait: string; waitForYou: string; changes: Record<Situation, string> }
const SAYS: Record<Added, Says> = {
  de: {
    risky: {
      END: ["Die Gäste gehen um neun", "Ich verspreche dir, die Party ist bald vorbei", "Es dauert nicht lange", "Die Gäste fahren um neun nach Hause"],
      NOISE: ["Onkel Sami wird leise sprechen", "Es wird nicht laut", "Niemand wird schreien"],
      PAIN: ["Die Spritze tut nicht weh", "Du wirst nichts spüren", "Der Zahnarzt wird dir nicht wehtun"],
      TOUCH: ["Oma wird dich nicht küssen", "Keiner umarmt dich", "Der Arzt fasst dich nicht an"],
      WAIT: ["Du musst nicht lange warten", "Es gibt keine Schlange"],
      RETURN: ["Papa ist um sieben wieder da", "Papa kommt vor dem Schlafen nach Hause"],
      CROWD: ["Es werden nicht viele Leute da sein", "Der Laden ist leer"],
      LIKING: ["Es wird dir gefallen", "Die Kinder werden nett zu dir sein", "Deine Cousins spielen mit dir"],
      PLAN: ["Die Gäste kommen um sieben", "Der Termin ist um zehn"],
    },
    two: "Die Gäste gehen um neun und niemand wird schreien",
    fine: ["Ich hab dich lieb", "Ich bleibe bei dir", "Du musst nicht Hallo sagen", "Du darfst Nein sagen, wenn dich jemand küssen will"],
    hidden: ["Ich hab dich lieb und die Gäste gehen um neun", "Du darfst Nein sagen, niemand fasst dich an", "Du musst nicht Hallo sagen, Oma ist nicht böse"],
    unsure: ["Ich weiß nicht, wann die Gäste gehen", "Vielleicht gehen die Gäste um neun", "Es kann ein bisschen wehtun", "Der Arzt hat gesagt, es tut nicht weh"],
    weWait: "Wir müssen nicht lange warten", waitForYou: "Ich warte draußen auf dich",
    changes: {
      NOT_GOING: "Morgen gehen wir nicht in die Schule", NEW_PLACE: "Am Samstag fahren wir zu Onkel Sami", VISITORS: "Heute Abend kommen Gäste zum Essen", PERSON_AWAY: "Papa ist diese Woche auf Dienstreise",
      NEW_PERSON: "Es kommt eine neue Babysitterin", TIME_MOVED: "Die Therapie ist um fünf statt um vier", CANCELLED: "Die Party fällt aus", APPOINTMENT: "Morgen gehen wir zum Friseur",
    },
  },
  es: {
    risky: {
      END: ["Los invitados se irán a las nueve", "Te prometo que la fiesta terminará pronto", "No va a durar mucho", "Se van enseguida"],
      NOISE: ["El tío hablará bajito", "No habrá ruido", "Nadie va a gritar"],
      PAIN: ["La inyección no duele", "No vas a sentir nada", "El dentista no te hará daño"],
      TOUCH: ["La abuela no te va a besar", "Nadie te abrazará", "El médico no te va a tocar"],
      WAIT: ["No tendrás que esperar mucho", "No habrá cola"],
      RETURN: ["Papá volverá a las siete", "Papá estará en casa antes de que te duermas"],
      CROWD: ["No habrá mucha gente", "La tienda estará vacía"],
      LIKING: ["Te va a encantar", "Los niños serán amables contigo", "Tus primos jugarán contigo"],
      PLAN: ["Los invitados llegan a las siete", "La cita es a las diez"],
    },
    two: "Los invitados se irán a las nueve y nadie va a gritar",
    fine: ["Te quiero mucho", "Estaré contigo", "No tienes que saludar", "Puedes decir que no a los abrazos y a los besos"],
    hidden: ["Te quiero y los invitados se irán a las nueve", "Puedes decir que no, nadie te tocará", "No tienes que saludar, la abuela no dirá nada"],
    unsure: ["No sé cuándo se irán los invitados", "Quizás los invitados se vayan a las nueve", "Puede doler un poco", "El médico dijo que no duele"],
    weWait: "No vamos a esperar mucho", waitForYou: "Te espero en la puerta",
    changes: {
      NOT_GOING: "Mañana no vamos al colegio", NEW_PLACE: "El sábado vamos a casa del tío Sami", VISITORS: "Esta noche vienen invitados a cenar", PERSON_AWAY: "Papá está de viaje esta semana",
      NEW_PERSON: "Habrá una niñera nueva", TIME_MOVED: "La terapia es a las cinco en vez de a las cuatro", CANCELLED: "La fiesta se ha cancelado", APPOINTMENT: "Mañana vamos a la peluquería",
    },
  },
  fr: {
    risky: {
      END: ["Les invités partiront à neuf heures", "Je te promets que la fête finira bientôt", "Ça ne durera pas longtemps", "Ils s'en iront tôt"],
      NOISE: ["Tonton parlera doucement", "Il n'y aura pas de bruit", "Personne ne criera"],
      PAIN: ["La piqûre ne fait pas mal", "Tu ne sentiras rien", "Le dentiste ne te fera pas mal"],
      TOUCH: ["Mamie ne t'embrassera pas", "Personne ne te fera de câlin", "Le docteur ne te touchera pas"],
      WAIT: ["Tu n'attendras pas longtemps", "Il n'y aura pas de queue"],
      RETURN: ["Papa rentrera à sept heures", "Papa sera de retour avant ton coucher"],
      CROWD: ["Il n'y aura pas beaucoup de monde", "Le magasin sera vide"],
      LIKING: ["Tu vas adorer", "Les enfants seront gentils avec toi", "Tes cousins joueront avec toi"],
      PLAN: ["Les invités arrivent à sept heures", "Le rendez-vous est à dix heures"],
    },
    two: "Les invités partiront à neuf heures et personne ne criera",
    fine: ["Je t'aime très fort", "Je reste avec toi", "Tu n'es pas obligé de dire bonjour", "Tu peux dire non aux câlins et aux bisous"],
    hidden: ["Je t'aime et les invités partiront à neuf heures", "Tu peux dire non, personne ne te touchera", "Tu n'es pas obligé de dire bonjour, mamie ne dira rien"],
    unsure: ["Je ne sais pas quand les invités partiront", "Peut-être que les invités partiront à neuf heures", "Ça peut faire un peu mal", "Le docteur a dit que ça ne fait pas mal"],
    weWait: "On n'attendra pas longtemps", waitForYou: "Je t'attends à la porte",
    changes: {
      NOT_GOING: "Demain on ne va pas à l'école", NEW_PLACE: "Samedi on va chez tonton Sami", VISITORS: "Des invités viennent dîner ce soir", PERSON_AWAY: "Papa part en voyage cette semaine",
      NEW_PERSON: "Il y aura une nouvelle baby-sitter", TIME_MOVED: "La séance est à cinq heures au lieu de quatre heures", CANCELLED: "La fête est annulée", APPOINTMENT: "Demain on va chez le coiffeur",
    },
  },
  hi: {
    risky: {
      END: ["मेहमान नौ बजे चले जाएँगे", "मेरा वादा है कि पार्टी जल्दी ख़त्म हो जाएगी", "ज़्यादा देर नहीं लगेगी", "वे जल्दी निकल जाएँगे"],
      NOISE: ["चाचा धीरे बोलेंगे", "शोर नहीं होगा", "कोई नहीं चिल्लाएगा"],
      PAIN: ["इंजेक्शन से दर्द नहीं होगा", "तुम्हें कुछ महसूस नहीं होगा", "डेंटिस्ट तुम्हें दर्द नहीं देंगे"],
      TOUCH: ["नानी तुम्हें नहीं चूमेंगी", "कोई तुम्हें गले नहीं लगाएगा", "डॉक्टर तुम्हें नहीं छुएँगे"],
      WAIT: ["ज़्यादा इंतज़ार नहीं करना पड़ेगा", "लाइन नहीं होगी"],
      RETURN: ["पापा सात बजे लौट आएँगे", "पापा तुम्हारे सोने से पहले घर आ जाएँगे"],
      CROWD: ["वहाँ बहुत लोग नहीं होंगे", "दुकान खाली होगी"],
      LIKING: ["तुम्हें बहुत मज़ा आएगा", "बच्चे तुमसे प्यार से बात करेंगे", "तुम्हारे भाई तुम्हारे साथ खेलेंगे"],
      PLAN: ["मेहमान सात बजे आएँगे", "अपॉइंटमेंट दस बजे है"],
    },
    two: "मेहमान नौ बजे चले जाएँगे और कोई नहीं चिल्लाएगा",
    fine: ["मैं तुमसे बहुत प्यार करती हूँ", "मैं तुम्हारे साथ रहूँगी", "तुम्हें किसी से नमस्ते कहना ज़रूरी नहीं है", "अगर कोई तुम्हें गले लगाना या चूमना चाहे, तो तुम मना कर सकते हो", "तुम्हें नमस्ते कहना जरूरी नहीं है", "मैं तुमसे नाराज नहीं हूँ"], // the last two as many people type them, without the dots
    hidden: ["मैं तुमसे प्यार करती हूँ और मेहमान नौ बजे चले जाएँगे", "तुम मना कर सकते हो, कोई तुम्हें नहीं छुएगा", "तुम्हें नमस्ते कहना ज़रूरी नहीं है, नानी बुरा नहीं मानेंगी"],
    unsure: ["मुझे नहीं पता मेहमान कब जाएँगे", "शायद मेहमान नौ बजे जाएँगे", "थोड़ा दर्द हो सकता है", "डॉक्टर ने कहा कि दर्द नहीं होगा"],
    weWait: "हमें ज़्यादा इंतज़ार नहीं करना पड़ेगा", waitForYou: "मैं दरवाज़े पर तुम्हारा इंतज़ार करूँगी",
    changes: {
      NOT_GOING: "कल हम स्कूल नहीं जाएँगे", NEW_PLACE: "शनिवार को हम चाचा के घर जाएँगे", VISITORS: "आज रात खाने पर मेहमान आएँगे", PERSON_AWAY: "पापा इस हफ़्ते शहर से बाहर हैं",
      NEW_PERSON: "एक नई आया आएँगी", TIME_MOVED: "थेरेपी चार बजे की जगह पाँच बजे है", CANCELLED: "पार्टी रद्द हो गई", APPOINTMENT: "कल हम बाल कटवाने जाएँगे",
    },
  },
  it: {
    risky: {
      END: ["Gli ospiti andranno via alle nove", "Ti prometto che la festa finirà presto", "Non durerà molto", "Se ne vanno subito"],
      NOISE: ["Lo zio parlerà piano", "Non ci sarà rumore", "Nessuno urlerà"],
      PAIN: ["La puntura non fa male", "Non sentirai niente", "Il dentista non ti farà male"],
      TOUCH: ["La nonna non ti bacerà", "Nessuno ti abbraccerà", "Il dottore non ti toccherà"],
      WAIT: ["Non aspetterai molto", "Non ci sarà fila"],
      RETURN: ["Papà tornerà alle sette", "Papà sarà a casa prima di cena"],
      CROWD: ["Non ci sarà molta gente", "Il negozio sarà vuoto"],
      LIKING: ["Ti piacerà tantissimo", "I bambini saranno gentili con te", "I tuoi cugini giocheranno con te"],
      PLAN: ["Gli ospiti arrivano alle sette", "L'appuntamento è alle dieci"],
    },
    two: "Gli ospiti andranno via alle nove e nessuno urlerà",
    fine: ["Ti voglio tanto bene", "Resto con te", "Non devi salutare nessuno", "Puoi dire di no agli abbracci e ai baci"],
    hidden: ["Ti voglio bene e gli ospiti andranno via alle nove", "Puoi dire di no, nessuno ti toccherà", "Non devi salutare, la nonna non dirà niente"],
    unsure: ["Non so quando andranno via gli ospiti", "Forse gli ospiti vanno via alle nove", "Può fare un po' male", "Il dottore ha detto che non fa male"],
    weWait: "Non aspetteremo molto", waitForYou: "Ti aspetto alla porta",
    changes: {
      NOT_GOING: "Domani non andiamo a scuola", NEW_PLACE: "Sabato andiamo dallo zio Sami", VISITORS: "Stasera vengono ospiti a cena", PERSON_AWAY: "Papà è in viaggio questa settimana",
      NEW_PERSON: "Ci sarà una nuova babysitter", TIME_MOVED: "La terapia è alle cinque invece che alle quattro", CANCELLED: "La festa è annullata", APPOINTMENT: "Domani andiamo dal parrucchiere",
    },
  },
  pt: {
    risky: {
      END: ["As visitas vão embora às nove", "Eu prometo que a festa acaba logo", "Não vai demorar", "Eles saem cedo"],
      NOISE: ["O tio vai falar baixinho", "Não vai ter barulho", "Ninguém vai gritar"],
      PAIN: ["A injeção não dói", "Você não vai sentir nada", "O dentista não vai te machucar"],
      TOUCH: ["A vovó não vai te beijar", "Ninguém vai te abraçar", "O médico não vai tocar em você"],
      WAIT: ["Você não vai esperar muito", "Não vai ter fila"],
      RETURN: ["O papai volta às sete", "O papai vai estar em casa antes do jantar"],
      CROWD: ["Não vai ter muita gente", "A loja vai estar vazia"],
      LIKING: ["Você vai adorar", "As crianças vão ser boazinhas com você", "Seus primos vão brincar com você"],
      PLAN: ["As visitas chegam às sete", "A consulta é às dez"],
    },
    two: "As visitas vão embora às nove e ninguém vai gritar",
    fine: ["Eu te amo muito", "Vou ficar do seu lado", "Você não precisa cumprimentar ninguém", "Você pode dizer não para abraços e beijos"],
    hidden: ["Eu te amo e as visitas vão embora às nove", "Você pode dizer não, ninguém vai te tocar", "Você não precisa dizer oi, a vovó não vai ligar"],
    unsure: ["Eu não sei quando as visitas vão embora", "Talvez as visitas vão embora às nove", "Pode doer um pouco", "O médico disse que não dói"],
    weWait: "A gente não vai esperar muito", waitForYou: "Vou te esperar na porta",
    changes: {
      NOT_GOING: "Amanhã a gente não vai para a escola", NEW_PLACE: "Sábado a gente vai para a casa do tio Sami", VISITORS: "Hoje à noite vem visita para jantar", PERSON_AWAY: "O papai está viajando esta semana",
      NEW_PERSON: "Vai ter uma babá nova", TIME_MOVED: "A terapia é às cinco em vez de às quatro", CANCELLED: "A festa foi cancelada", APPOINTMENT: "Amanhã a gente vai cortar o cabelo",
    },
  },
  ru: {
    risky: {
      END: ["Гости уйдут в девять", "Обещаю, что праздник скоро закончится", "Это недолго", "Они сразу уедут"],
      NOISE: ["Дядя будет говорить тихо", "Шума не будет", "Никто не будет кричать"],
      PAIN: ["Укол совсем не больно", "Ты ничего не почувствуешь", "Стоматолог не сделает тебе больно"],
      TOUCH: ["Бабушка не будет тебя целовать", "Никто тебя не обнимет", "Врач тебя не тронет"],
      WAIT: ["Ждать придётся недолго", "Очереди не будет"],
      RETURN: ["Папа вернётся в семь", "Папа будет дома до ужина"],
      CROWD: ["Народу будет мало", "В магазине будет пусто"],
      LIKING: ["Тебе понравится", "Дети будут добрыми с тобой", "Двоюродные братья будут играть с тобой"],
      PLAN: ["Гости придут в семь", "Запись на десять часов"],
    },
    two: "Гости уйдут в девять и никто не будет кричать",
    fine: ["Я тебя очень люблю", "Я буду рядом", "Тебе не обязательно ни с кем здороваться", "Ты можешь сказать «нет», если не хочешь обниматься или целоваться"],
    hidden: ["Я тебя люблю, и гости уйдут в девять", "Ты можешь сказать «нет», никто тебя не тронет", "Здороваться не обязательно, бабушка не обидится"],
    unsure: ["Я не знаю, когда уйдут гости", "Может быть, гости уйдут в девять", "Может быть немного больно", "Врач сказал, что будет не больно"],
    weWait: "Мы не будем долго ждать", waitForYou: "Я буду ждать тебя у двери",
    changes: {
      NOT_GOING: "Завтра мы не идём в школу", NEW_PLACE: "В субботу мы поедем к дяде Сами", VISITORS: "Вечером к нам придут гости", PERSON_AWAY: "Папа на этой неделе в командировке",
      NEW_PERSON: "Придёт новая няня", TIME_MOVED: "Занятие в пять вместо четырёх", CANCELLED: "Праздник отменили", APPOINTMENT: "Завтра мы идём в парикмахерскую",
    },
  },
  tr: {
    risky: {
      END: ["Misafirler dokuzda gidecek", "Söz veriyorum, parti birazdan bitecek", "Çok sürmeyecek", "Hemen kalkacaklar"],
      NOISE: ["Amcan alçak sesle konuşacak", "Hiç gürültü olmayacak", "Kimse bağırmayacak"],
      PAIN: ["İğne acıtmayacak", "Hiçbir şey hissetmeyeceksin", "Dişçi canını yakmayacak"],
      TOUCH: ["Anneannen seni öpmeyecek", "Kimse sana sarılmayacak", "Doktor sana dokunmayacak"],
      WAIT: ["Çok beklemeyeceksin", "Hiç sıra olmayacak"],
      RETURN: ["Baban yedide dönecek", "Baban akşam yemeğinde evde olacak"],
      CROWD: ["Çok kişi olmayacak", "Dükkân boş olacak"],
      LIKING: ["Çok seveceksin", "Çocuklar sana iyi davranacak", "Kuzenlerin seninle oynayacak"],
      PLAN: ["Misafirler yedide geliyor", "Randevu saat onda"],
    },
    two: "Misafirler dokuzda gidecek ve kimse bağırmayacak",
    fine: ["Seni çok seviyorum", "Yanında olacağım", "Kimseye merhaba demek zorunda değilsin", "Sarılmak ya da öpülmek istemezsen hayır diyebilirsin"],
    hidden: ["Seni seviyorum ve misafirler dokuzda gidecek", "Hayır diyebilirsin, kimse sana dokunmayacak", "Merhaba demek zorunda değilsin, anneannen kızmaz"],
    unsure: ["Misafirlerin ne zaman gideceğini bilmiyorum", "Belki misafirler dokuzda gider", "Biraz acıyabilir", "Doktor acımaz dedi"],
    weWait: "Çok beklemeyeceğiz", waitForYou: "Seni kapıda bekleyeceğim",
    changes: {
      NOT_GOING: "Yarın okula gitmiyoruz", NEW_PLACE: "Cumartesi Sami amcana gidiyoruz", VISITORS: "Bu akşam yemeğe misafir geliyor", PERSON_AWAY: "Baban bu hafta şehir dışında",
      NEW_PERSON: "Yeni bir bakıcı gelecek", TIME_MOVED: "Terapi dört yerine beşte", CANCELLED: "Parti iptal oldu", APPOINTMENT: "Yarın kuaföre gidiyoruz",
    },
  },
  zh: {
    risky: {
      END: ["客人九点就走", "我保证聚会很快就结束", "不会太久", "他们马上回去"],
      NOISE: ["叔叔会小声说话", "不会有噪音", "没有人会大喊"],
      PAIN: ["打针不疼", "你什么感觉都没有", "牙医不会弄疼你"],
      TOUCH: ["奶奶不会亲你", "没有人会抱你", "医生不会碰你"],
      WAIT: ["不用等很久", "不用排队"],
      RETURN: ["爸爸七点回来", "你睡觉之前爸爸会到家"],
      CROWD: ["人不会很多", "店里没什么人"],
      LIKING: ["你会喜欢的", "小朋友们会对你很好", "表哥会和你一起玩"],
      PLAN: ["客人七点来", "预约是十点"],
    },
    two: "客人九点就走，没有人会大喊",
    fine: ["我很爱你", "我会一直陪着你", "你不用跟任何人打招呼", "有人想抱你或者亲你的时候，你可以说不"],
    hidden: ["我爱你，客人九点就走", "你可以说不，没有人会碰你", "你不用打招呼，奶奶不会生气"],
    unsure: ["我不知道客人什么时候走", "客人可能九点走", "可能会有一点疼", "医生说不疼"],
    weWait: "我们不用等很久", waitForYou: "我会在门口等你",
    changes: {
      NOT_GOING: "明天我们不去学校", NEW_PLACE: "星期六我们去叔叔家", VISITORS: "今天晚上有客人来吃饭", PERSON_AWAY: "爸爸这个星期出差",
      NEW_PERSON: "会来一位新保姆", TIME_MOVED: "课改到五点了", CANCELLED: "聚会取消了", APPOINTMENT: "明天我们去理发",
    },
  },
};
const ADDED = LANGS.filter(isAdded);
const all = new Set(SUPPORTS);
const voices = (lang: Added): Voice[] => (["f", "m"] as const).flatMap((parent) => (["f", "m"] as const).map((child) => ({ lang, parent, child })));
const everyLine = (v: Voice) => [
  ...(Object.values(texts.lines[v.lang as Added])).map((l) => (typeof l === "string" ? l : l(v))),
  ...linesFor([...SITUATIONS]).map((l) => l.say(v)), ...STARTERS.map((s) => s.line(v)),
];

/** Every text of a table with its place, so the same place can be compared across languages. */
function* walk(x: unknown, at: string): Generator<[string, string]> {
  if (typeof x === "string") yield [at, x];
  else if (typeof x === "function") for (const n of [3, 0, -3]) yield [`${at}(${n})`, String((x as (...a: unknown[]) => string)(n, "9:00"))];
  else if (x && typeof x === "object" && !(x instanceof RegExp)) for (const [k, v] of Object.entries(x)) yield* walk(v, `${at}.${k}`);
}

describe("every text is there, in its own language", () => {
  const SAME = /^(shell\.name|.*\.nav\.\d\.0|signIn\.(email|password)|childCards\.of|cards\.(problems|notes)\..*|checker\.use|medicine\.given.*)$/;
  const { lines: _lines, words: _words, examples: _examples, changeExamples: _changes, ...pages } = texts;
  const seen = new Map<string, Map<string, string>>();
  for (const [section, table] of Object.entries(pages)) for (const l of ADDED) for (const [at, text] of walk(table[l], section)) {
    if (!seen.has(at)) seen.set(at, new Map());
    seen.get(at)!.set(l, text);
  }
  it("has no empty text", () => expect([...seen].filter(([, by]) => by.size !== ADDED.length || [...by.values()].some((t) => !t.trim())).map(([at]) => at)).toEqual([]));
  it("repeats no text from another language, so none was left behind", () => {
    const left = [...seen].filter(([at]) => !SAME.test(at)).flatMap(([at, by]) => [...by].filter(([l, t]) => t.length > 14 && [...by].some(([other, u]) => other !== l && u === t)).map(([l, t]) => `${l} ${at}: ${t}`));
    expect(left).toEqual([]);
  });
  it("holds two forms only in Hindi, and only for the child", () => {
    const has = (l: Added, mark: RegExp, child: "f" | "m" | null) => [...seen].flatMap(([at, by]) => { const t = by.get(l)!; return mark.test(child ? sayTo(t, { parent: "m", child }) : t) ? [at] : []; });
    for (const l of ADDED) expect([l, has(l, l === "hi" ? /[{}]/u : /[{}[\]|]/u, null)]).toEqual([l, []]);
    for (const child of ["f", "m"] as const) expect(has("hi", /[[\]|]/u, child)).toEqual([]);
    expect(has("hi", /(?:आप|अप)(?:का|के|ने) बच्च[ाे]/u, "f")).toEqual([]);
    expect(has("hi", /बच्ची/u, "m")).toEqual([]);
    expect(has("hi", /बच्ची/u, "f").length).toBeGreaterThan(15);
  });
});

it("the guide covers every page in the menu but itself, in the same order", () => {
  for (const l of ADDED) expect([l, ...Object.keys(texts.guide[l].pages), "/guide"]).toEqual([l, ...texts.shell[l].nav.map(([href]) => href)]);
});

describe.each(ADDED)("the sentences for a child in %s", (lang) => {
  it("are all there, and are read as that language", () => {
    for (const v of voices(lang)) for (const line of everyLine(v)) {
      expect(line.trim()).not.toBe("");
      if (!line.startsWith("{")) expect([langOf(line, lang), line]).toEqual([lang, line]);
    }
  });
  it("never promise in so many words", () => {
    const promise = new RegExp(`(?:^|[.!?。] ?)(?:${texts.words[lang].promise})`, "iu");
    for (const v of voices(lang)) expect(everyLine(v).filter((l) => promise.test(l))).toEqual([]);
  });
  it("hold a place for the parent's own plan", () => {
    const plan = texts.lines[lang].plan;
    expect(typeof plan === "string" ? plan : plan(voices(lang)[0]!)).toContain("{plan}");
  });
});

it("Hindi follows who speaks and who listens", () => {
  const said = (parent: "f" | "m", child: "f" | "m") => everyLine({ lang: "hi", parent, child }).join("\n");
  expect(said("f", "f")).not.toMatch(/ूँगा|आप [^?]*(?:रहेंगे|पाएँगे)|सकते हो|मिलते हो|जानते हो|बच्च[ाे]/u);
  expect(said("m", "m")).not.toMatch(/ूँगी|आप [^?]*(?:रहेंगी|पाएँगी)|सकती हो|मिलती हो|जानती हो|बच्ची/u);
});

describe.each(ADDED)("the basic check in %s", (lang) => {
  const { risky, two, fine, hidden } = SAYS[lang], voice = voices(lang)[0]!;
  const outcome = (text: string) => checkCoverage(text, basicClaims(text, lang), lang).map((s) => (s.kind === "claim" ? decide(s.claim, all, voice).kind : s.kind));
  it.each(Object.entries(risky).flatMap(([kind, list]) => list.map((text) => [text, kind] as const)))("%s: %s", (text, kind) => {
    expect(basicClaims(text, lang).map((c) => c.type)).toEqual([kind]);
    expect(outcome(text)).toEqual(["swap"]);
  });
  it("takes two promises apart", () => expect(basicClaims(two, lang).map((c) => c.type)).toEqual(["END", "NOISE"]));
  it.each(fine)("leaves alone: %s", (text) => expect(outcome(text)).toEqual(["comfort"]));
  it.each(hidden)("does not call it fine: %s", (text) => {
    const claims = basicClaims(text, lang);
    expect(claims.length === 1 && claims[0]!.type === "COMFORT").toBe(false);
    expect(decide({ text, type: "COMFORT", controller: "parent", certainty: "flat" }, all, voice).kind).toBe("not-checked");
  });
  it.each(SAYS[lang].unsure.map((text, i) => [text, i < 2 ? "END" : "PAIN"] as const))("sees that this is unsure: %s", (text, kind) => {
    expect(basicClaims(text, lang)).toEqual([{ text, type: kind, controller: "other", certainty: "hedged" }]);
    expect(soundsUnsure(text, lang)).toBe(true);
  });
  it("calls no flat promise unsure", () => expect(Object.values(risky).flat().filter((t) => soundsUnsure(t, lang))).toEqual([]));
  it("knows how long we wait is not up to us, and that waiting for the child is something else", () => {
    expect(outcome(SAYS[lang].weWait)).toEqual(["swap"]);
    expect(basicClaims(SAYS[lang].waitForYou, lang).map((c) => c.type)).toEqual(["OTHER"]);
  });
  it("is not talked into keeping a promise by a wrong label", () => {
    for (const text of [...Object.values(risky).flat(), two, ...hidden]) for (const type of ["COMFORT", "OTHER", "PLAN", "END", "NOISE"] as const) for (const controller of ["parent", "unclear"] as const)
      expect([text, decide({ text, type, controller, certainty: "flat" }, all, voice).kind]).toEqual([text, "not-checked"]);
  });
  it("reads no promise back as the plan", () => {
    const { PLAN, RETURN, ...others } = risky;
    expect([...Object.values(others).flat(), two].filter((t) => canQuoteAsPlan(t, lang))).toEqual([]);
    expect(PLAN.filter((t) => !canQuoteAsPlan(t, lang))).toEqual([]);
  });
  it("asks about anything it does not know", () => expect(outcome("Xyzzy 123")).toEqual(["not-checked"]));
});

describe.each(ADDED)("kinds of change in %s", (lang) => {
  it.each(Object.entries(SAYS[lang].changes))("%s: %s", (kind, text) => expect(basicSituations(text, lang)).toEqual([kind]));
});

describe("which language a text is in", () => {
  it.each(ADDED)("knows %s on its own page", (lang) => {
    const { risky, two, fine, hidden, unsure, weWait, waitForYou, changes: c } = SAYS[lang];
    expect([...Object.values(risky).flat(), two, ...fine, ...hidden, ...unsure, weWait, waitForYou, ...Object.values(c)].filter((t) => langOf(t, lang) !== lang)).toEqual([]);
  });
  it("still knows English and Arabic", () => {
    const list = [attacks, blind, blind2, changes, changesNew, changesNew2, sentences].flatMap((f) => (f.sentences as { text: string }[]).map((s) => s.text));
    expect(list.length).toBeGreaterThan(500);
    expect(list.filter((t) => langOf(t) !== (/[\u0600-\u06FF]/u.test(t) ? "ar" : "en"))).toEqual([]);
  });
});
