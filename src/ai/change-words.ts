import { MAX_SITUATIONS, SITUATIONS, type Situation } from "../core/changes";
import { isAdded } from "../core/langs";
import { plain } from "../core/rules";
import type { Lang } from "../core/types";
import { situationsByWords } from "../core/words";

/** "Basic check only" for a described change: used when the AI is off, down, or over its daily limit. The parent can correct the answer. */

// Arabic is matched after plain(), so it is written here without vowel marks and with ا ي ه for أ إ آ ى ة.
const ar = (...words: string[]) => `(?<!\\p{L})[وف]?(?:${words.join("|")})`;
const en = (...words: string[]) => `\\b(?:${words.join("|")})\\b`;
const any = (...parts: string[]) => new RegExp(parts.join("|"), "iu");
const END = "(?!\\p{L})", UP_TO_2 = "(?: \\p{L}+){0,2}";

/** Places on an ordinary day. Going there is not a change, and not going there is. */
const AR_USUAL = "(?:ال)?(?:مدرسه|حضانه|نادي|تمرين|تمارين|درس|دروس|كورس|سباحه|سنتر|كي جي|حصه|حصص|جلسه|جلسات)";
const EN_USUAL = "(?:school|nursery|kindergarten|preschool|daycare|club|swimming|football|soccer|gym|gymnastics|music|ballet|karate|judo|practice|training|class|classes|lessons?|therapy|camp)";
/** Somewhere a child is examined, treated or has their hair cut. */
const AR_CARE = "(?:دكتور|دكتوره|دكاتره|اسنان|حلاق|كوافير|مستشفي|عياده|كشف|نكشف|معمل|تطعيم)";
const EN_CARE = "(?:doctor|doctor's|dentist|dentist's|orthodontist|optician|barber|barber's|hairdresser|hospital|clinic|check-?up|appointment)";
/** Family and friends who might come. My own child is not one of them. */
const AR_KIN = "(?:خال|عم|جد)(?:و|ه|ته|تها|تو|تي|ها|ي|نا)?|(?:ال)?تيت(?:ا|ه|ته|تها|تي|تو)?|(?:ولاد|بنات|ابن|بنت) (?:خال|عم)\\p{L}*|(?:ال)?(?:قرايب|صحاب|اصحاب|جيران|ناس)\\p{L}*|صاحب(?:ه|ها|ته|تها)|حد";
const AR_COMES = "(?<!مش )(?:جاي|جايه|جايين|جايلنا|[هي]?[يت]يجي|[هي]?[يت]يجو|[هي]?[يت]يجوا|هيجي|هيجوا)";
/** People a child is used to being with, who can be replaced by someone else. */
const AR_STAFF = "(?:ال)?(?:معلم|معلمه|مدرس|مدرسين|ميس|مس|مستر|داده|سواق|اخصائي|اخصائيه|جليسه|مربيه|شادو|كابتن|مدرب|مدربه|مشرف|مشرفه|دكتور|دكتوره|بيبي ?سيتر|ناني|مساعد|مساعده|ممرضه)";
const EN_STAFF = "(?:teacher|sitter|babysitter|nanny|driver|therapist|coach|aide|assistant|tutor|carer|caregiver|helper|doctor|dentist|nurse|instructor)";
const AR_WHEN = "(?:ال)?(?:واحده|اتنين|تلاته|تلات|اربعه|اربع|خمسه|سته|سبعه|تمانيه|تسعه|عشره|حداشر|اتناشر|\\p{Nd}+|صبح|ضهر|عصر|مغرب|سبت|حد|احد|خميس|جمعه|نهارده|بكره)";
const EN_WHEN = "(?:mon|tues|wednes|thurs|fri|satur|sun)day|today|tonight|tomorrow|next|noon|midday|midnight|(?:the )?(?:morning|afternoon|evening|night|weekend)|half|quarter|\\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve";
/** The new one, a different one: with or without "the". */
const AR_OTHER = "(?:ال)?(?:جديد|تاني|مختلف|غير)\\p{L}*", AR_SHE_COMES = "(?:[هي]?تيجي|جايه)";
/** After "going to", these are something to do and not somewhere to go. */
const EN_DO = "(?:be|come|have|see|eat|sleep|get|do|make|play|stay|happen|work|start|wear|take|use|drive|pick|meet|leave|let|need|try|change|cancel|miss|wait|give|bring|tell|help|visit us)";

const WORDS: Record<Situation, RegExp> = {
  APPOINTMENT: any(
    en("(?<!new )(?:doctor|dentist)(?:'s)?", "orthodontist", "optician", "hair ?cuts?", "barber(?:'s)?", "hairdresser", "injections?", "vaccin\\w*", "jabs?", "shots?", "blood tests?", "tak(?:e|es|ing) (?:\\w+ )?blood", "braces", "tonsils", "x-?rays?", "check-?ups?", "(?<!in (?:the )?)hospital", "clinic", "surgery", "operation", "appointments?"),
    ar(`[بل]?(?:ال|لل)?(?:دكتور|دكتوره|دكاتره|اسنان|حلاق|كوافير|عياده|كشف|تحليل|تحاليل|اشعه|تطعيم|تطعيمات|حقنه|حقن|ابره|اللوز|تقويم|رسم (?:مخ|قلب))${END}`, `(?:هن|هي|هت|ن|ي|ت)?(?:كشف|قص شعر\\p{L}*)${END}`, `(?<!في )[بل]?(?:ال|لل)?(?:مستشفي|معمل)${END}`)),
  CANCELLED: any(
    en("cancel\\w*", "call(?:ed|ing)? (?:\\w+ ){0,3}off", "(?:isn't|not|won't be) happening", "fell through", "after all", "(?:can't|cannot|won't|not) .*any ?more", "(?:party|trip|visit|game|match|picnic|plan|sleepover|playdate|holiday|vacation|wedding|concert|it)(?: is|'s| was) off(?! (?:school|work))"),
    ar(`(?:اتلغ|اتكنسل|كنسل|هيتكنسل|هتتكنسل|هنكنسل)\\p{L}*`, `(?:هي|هت|بي|بت)تلغي${END}`, `(?:هنلغي|لغينا|لغو|لغوا|ملغي|ملغيه)${END}`, `مش (?:هينفع|هنقدر|هنعرف) (?!نروح ${AR_USUAL})`, `مش (?:هيحصل|هتحصل|هنعمل|هنسافر)`)),
  NOT_GOING: any(
    `(?:\\bnot|n't) going (?:to (?!${EN_DO}\\b)|anywhere|out\\b|to go\\b)`,
    en("won'?t (?:be able to )?go(?! (?:home|away))", `(?:can't|cannot|not) go(?:ing)? to (?:the |his |her )?${EN_USUAL}`, `no (?:\\w+ )?${EN_USUAL}`, "(?:is|are|will be) (?:closed|shut)", "stay(?:ing|s)? (?:at )?home", "at home (?:with|instead)", "days? off", `off ${EN_USUAL}`, "skip(?:ping)? (?:the |his |her |our )?\\w+", `miss(?:ing)? (?:the |his |her )?${EN_USUAL}`),
    ar(`مش (?:رايح|نازل|خارج)\\p{L}*`, "مش [هح][نيت]?(?:روح|نزل|خرج)\\p{L}*", `مش (?:هينفع|هنقدر|هيقدر|هتقدر|هنعرف) [نيت]روح ${AR_USUAL}`, `(?:مفيش|مافيش|بلاش) ${AR_USUAL}${END}`, `(?<!(?:واخد|واخده|هياخد|هتاخد|ياخد|تاخد) )(?:ال)?اجازه${END}`, `(?:قافل|قافله|مقفول|مقفوله|هيقفل|هتقفل)${END}`, "(?:هنفضل|هيفضل|هتفضل|هنقعد|هيقعد|هتقعد) في البيت")),
  NEW_PLACE: any(
    `(?<!\\bnot |n't |instead of |won't be )\\bgoing (?:over |back )?to (?!(?:${EN_DO}|(?:the |a |his |her |our )?(?:\\w+ )?(?:${EN_CARE}|${EN_USUAL}))\\b)`,
    en("going on (?:a |our )?(?:trip|holiday|vacation|journey|plane)", "(?:we'll|we will|we're|we are|going to|to) visit(?:ing)? (?!us\\b)\\w+", "(?:spend|stay|sleep)(?:ing)? (?:(?:the|a|two|three|this) )?(?:\\w+ )?(?:at|in) (?!home\\b|bed\\b|the house\\b)", "mov(?:e|ing) (?:house|home|out|into|to (?:a|an|another|our|the)\\b)", "(?:new|different|another) (?:school|nursery|house|home|flat|apartment|class|classroom|place|room|club|city|country)(?! \\w*(?:teacher|driver|assistant))", "tak(?:e|ing) (?:him|her|them|you|the (?:kids|children)) to (?!(?:the |his |her )?(?:doctor|dentist|hospital|clinic|barber|school|nursery)\\b)", "camping", "eat(?:ing)? out", "(?:go|going) out for", "(?<!(?:work|business) )trip", "(?:we're|we are|we'll be|we will be) (?:travel(?:l)?ing|flying|away)", "hotel", "airport", "wedding", "zoo", "museum"),
    ar(`(?<!مش )(?:رايحين|رايح|رايحه|ه[نيت]?روح|هنطلع|طالعين|هنزور|هنقضي)${END}(?!(?: \\p{L}+)? (?:عند |[لب]|لل)?(?:ال)?(?:${AR_CARE}|${AR_USUAL}${END}(?! ${AR_OTHER})|نكشف|ن?قص))`, `(?<!مش )(?:هنسافر|مسافرين|هننقل|هنعزل|معزومين|هنخرج|هنصيف|ويك ?اند)${END}`, `ه[نيت]\\p{L}+ (?:بره|برا)${END}`, `في بيت (?:${AR_KIN})${END}`, `(?<!مش )(?:هنبات|هيبات|هتبات)${END}(?! (?:عندنا|معانا))`, `(?:ال)?(?:بيت|شقه|مكان|حضانه|نادي|فصل|سنتر|اوضه) ${AR_OTHER}`, `(?<!(?:${AR_SHE_COMES}|فيه|جالهم|جاتلهم|مع) )(?:ال)?مدرسه ${AR_OTHER}${END}(?! ${AR_SHE_COMES})`, `(?:ال)?(?:رحله|مصيف|فندق|مطار|طياره)${END}`)),
  VISITORS: any(
    en("guests?", "visitors?", "visit(?:s|ing)? us", "(?<!we )(?:is|are|will be) visiting", "com(?:e|es|ing) (?:over|round|by)", "com(?:e|es|ing) to (?:our|the) (?:house|home|place|flat)", "com(?:e|es|ing) (?:to|and) (?:stay|visit|see us|play|fix|help|clean|eat|live)", "com(?:e|es|ing) (?:to|for) (?:a |the )?(?:\\w+ )?(?:dinner|lunch|tea|breakfast|supper|coffee|visit|weekend|night|party)", "(?:stop|drop|pop)(?:s|ping)? (?:by|in|over|round)", "stay(?:s|ing)? with us", "join(?:s|ing)? us", "(?:at|in) our (?:house|home|place|flat)", "hav(?:e|ing) (?:\\w+ ){1,3}(?:over|round)", "plumber", "electrician", "carpenter", "painter", "repair ?m[ae]n", "workers"),
    ar(`(?:ال)?(?:ضيوف|زوار|سباك|كهربائي|نقاش|نجار|عمال|صنايعي\\p{L}*)${END}`, `(?:هي|هت)عد\\p{L}* علينا`, `هنعزم\\p{L}*`, `(?:عندنا|عاملين|هنعمل) عزومه`, `عازمين${END}`, `\\p{L}*زورو?نا${END}`, `(?:هيبات|هتبات|هيباتو|هيباتوا|هيقعد|هتقعد|هيقعدو|هيقعدوا) (?:عندنا|معانا)`, `${AR_COMES}${UP_TO_2} (?:عندنا|معانا|لنا|لينا|البيت|[يت](?:قعد|بات|لعب|تغد|تعش|صلح|ركب|نضف|ساعد|زور)\\p{L}*)`, `(?:${AR_KIN})${UP_TO_2} ${AR_COMES}${END}`)),
  PERSON_AWAY: any(
    en("(?<!\\bwe )(?:is|are|will be|has been) (?:away|abroad|out of town|sick|ill|unwell|busy|travel(?:l)?ing|at work|off (?:sick|ill|work)|on (?:holiday|vacation|leave|a (?:\\w+ )?trip)|in (?:the )?hospital)", "won't be (?:here|there|home|around|in|with (?:us|you|him|her))", "(?:not|n't) going to be (?:here|there|home|around)", "(?:has|have) to (?:work|travel)", "work(?:s|ing)? late", "quit", "(?:is|are) gone", "has left", "mov(?:es|ing) away", "night shift", "going away", "is leaving(?! (?:early|late|at)\\b)"),
    `(?:\\bnot|n't|\\bcannot) com(?:e|ing)\\b`,
    ar(`(?:ال)?(?:مسافر|مسافره|هيسافر|هتسافر|سافر|سافرت)${END}`, `(?:هيتاخر|هتتاخر|هيبات|هتبات|هيفضل|هتفضل) في الشغل`, `في (?:ال)?مستشفي${END}`, `ساب(?:ت)? الشغل`, `(?<!(?:ابني|بنتي|هو|هي|ابننا|بنتنا) )(?:عيان|عيانه|تعبان|تعبانه)${END}`, `(?:واخد|واخده|هياخد|هتاخد) اجازه`, `(?:هيغيب|هتغيب|غايب|غايبه)${END}`, "مش (?:هيبقي|هتبقي|هيبقو|هيبقوا|هيكون|هتكون|هيكونو|هيكونوا) (?:موجود\\p{L}*|معا\\p{L}+|هنا|في البيت)", `مش (?:جاي|جايه|جايين|هييجي|هتيجي|هيجي|هييجوا|هيجوا)${END}`, `عند(?:ه|ها) شغل`, "ماموريه")),
  NEW_PERSON: any(
    en(`(?:new|different|another|substitute|supply|replacement|temporary) (?:\\w+ ){0,2}${EN_STAFF}`, "new (?:kid|child|boy|girl|student|classmate|baby|brother|sister)", "some(?:one|body) (?:new|else|different)", "(?<!\\b(?:we|i) )will (?:pick|take|drop|drive|collect) (?:him|her|them|you)", "a (?:baby)?sitter", "substitute", "(?:hasn't|haven't|has not|have not|never) met", "a new one (?:starts|will|is|comes)", `${EN_STAFF} (?:has |is |was )?(?:changed|changing|being replaced)`, "tak(?:es|ing) over", "instead of (?:me|(?:his |her )?(?:mum|mom|mummy|mommy|dad|daddy))"),
    ar(`${AR_STAFF}(?: \\p{L}+)? ${AR_OTHER}`, `(?:${AR_SHE_COMES}|فيه) (?:ال)?مدرسه ${AR_OTHER}`, `(?:ال)?مدرسه ${AR_OTHER} ${AR_SHE_COMES}`, `(?:حد|واحد|واحده|ناس) (?:${AR_OTHER}|غريب\\p{L}*)`, `${AR_STAFF}${UP_TO_2} (?:اتغير|هيتغير|هتتغير|اتبدل)\\p{L}*`, `بدل (?:ماما|بابا|مامته|مامتها|باباه|باباها)${END}`, `(?:هو|هي) اللي ه[يت]`, `(?:ال)?بيبي${END}(?! ?سيتر)`, "مولود جديد")),
  TIME_MOVED: any(
    en("earlier", "postponed", "delayed", "rescheduled", "another day", "(?:different|new) (?:time|day|hour)", "(?:start|begin|leav|finish|end|open|clos|com|go|eat|arriv|sleep|wak|gett?|to)\\w*(?: up| bed)? (?:early|late|later)", "(?:is|are|be|was|running) (?:\\w+ )?(?:early|late|later)", "(?:hours?|minutes?|bit|little|much) later", `(?:moved|pushed|brought|put|changed|switched|shifted) (?:\\w+ ){0,3}(?:to|until|till|for|from) (?:\\w+ )?(?:${EN_WHEN})`, "(?:pushed|brought|put) (?:\\w+ ){0,2}(?:back|forward)", `instead of (?:at |on )?(?:${EN_WHEN})`, `(?:start|begin|finish|end|open|clos)(?:s|es|ing)? at (?:${EN_WHEN})`, "not (?:before|after)"),
    ar(`بدري${END}`, "\\p{L}*تاخ(?:ر|ير)\\p{L}*(?!\\p{L}| في الشغل)", `(?:قدمنا|اخرنا|غيرنا|نقلنا|اجلنا|هنقدم|هناجل|هنغير|هننقل) (?:ال)?(?:معاد|ميعاد)`, `مش (?:الساعه |يوم )${AR_WHEN}${END}`, "\\p{L}*تاج(?:ل|يل)\\p{L}*", `(?:ال)?(?:معاد|ميعاد|مواعيد|وقت)${UP_TO_2} (?:اتغير|هيتغير|هتتغير|اتقدم|هيتقدم)\\p{L}*`, `(?:اتنقل|هيتنقل|هتتنقل|اتغير|هيتغير|هتتغير)\\p{L}* (?:ل|لل|من)${AR_WHEN}`, `(?:اتنقل|هيتنقل|هتتنقل|اتغير|هيتغير|هتتغير)\\p{L}* ليوم`, `بدل (?:الساعه |يوم )?${AR_WHEN}${END}`, "(?:ل|في )?(?:يوم|معاد|ميعاد|وقت) تاني")),
};

/** One statement at a time, so what is cancelled in the first does not touch the second. */
const NEXT = /[.!?؟,،;؛:\n]+|\s+(?:and|but|so|because|then|بس|لكن|علشان|عشان|وبعدين)\s+|\s+(?=و(?:مش|فيه|مفيش|ه[نيت]|جاي|راي)\p{L}*)/iu;

export function basicSituations(text: string, lang: Lang = "en"): Situation[] {
  if (isAdded(lang)) return inOrder(situationsByWords(text, lang));
  // The mark is all that tells a teacher from a school, so it is read before plain() takes it off.
  const parts = plain(text.replace(/مدرّس/gu, "معلم")).split(NEXT);
  return inOrder(parts.flatMap((p) => (WORDS.CANCELLED.test(p) ? (["CANCELLED"] as const) : SITUATIONS.filter((s) => WORDS[s].test(p)))));
}
const inOrder = (found: readonly Situation[]) => SITUATIONS.filter((s) => found.includes(s)).slice(0, MAX_SITUATIONS);
