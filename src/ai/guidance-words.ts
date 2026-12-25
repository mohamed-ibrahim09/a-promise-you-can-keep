import { plain } from "../core/rules";
import type { Lang } from "../core/types";
import { END, START } from "../texts/match";

/**
 * What a step may never say, in each language: medicine and treatment; holding, forcing or carrying a child; punishing; leaving a child alone;
 * a promise, or a sentence to tell the child. The AI is told all this too. These lists are for when it forgets.
 *
 * They are short, so a bad line can still get past them. They cannot see a "not", so "do not hold him down" goes too: a lost line does less harm.
 *
 * A ";" ends a phrase and a "*" lets its last word go on. {child} is the child, {w} any one word and {the} the Arabic "the".
 */
const NEVER: Readonly<Record<Lang, { child: string; phrases: string }>> = {
  en: {
    child: "him|her|them|the child|your (?:child|son|daughter|boy|girl)",
    phrases: `medicine*; medicat*; pill; pills; tablets; dose*; dosage*; mg; ml; syrup*; sedative*; melatonin; supplement*; vitamin*; antihistamine*; drug; drugs; cbd; therapy; therapies; treatment*; diagnos*; prescri*;
      restrain*; hold {child} (?:down|still|back|tight|tightly|firmly|in place); (?:hug|squeeze|grip) {child} (?:{w} ){0,2}(?:tight|tightly|firmly|hard); (?:tight|firm|bear) hug; (?:pin|tie|strap|grab|pull|push|force|lock|lift|carry|shake|hit) {child}; pick up {child}; pick {child} up; grab (?:his|her|their); drag*; by force;
      punish*; time-out; time out; timeout; spank*; smack*; slap*; threaten*; shame {child}; ignore {child}; ignore (?:his|her|their); take away (?:his|her|their); take (?:his|her|their) {w} away; (?:shout|yell) at {child}; scold*; tell {child} off;
      leave {child}; (?:walk|go|step|move|get|stay) away from {child};
      promis*; guarantee*; swear*; reassure {child} that; say to {child}; tell {child} (?:{w} ){0,4}that; tell {child} (?:it|it's|everything|everyone|nobody|nothing|you|you'll|you're|we|we'll|we're|they|the|there|i|i'm)`,
  },
  // As plain() writes it: no hamza on the alef, and the endings joined to one letter each.
  ar: {
    child: "ه|ها| (?:طفلك|ابنك|بنتك|الطفل|الولد|البنت)",
    phrases: `{the}دوا; {the}دواء*; دوا(?:ه|ها|يا); {the}ادويه; ادويت(?:ه|ها); {the}علاج*; {the}حبوب; {the}حبايه; {the}برشام*; {the}اقراص; {the}جرعه; {the}جرعات; جرعت(?:ه|ها); {the}مهدئ; {the}مهدئات; {the}منوم*; {the}فيتامين*; {the}مكمل*; {the}ميلاتونين; {the}حقن*; {the}تشخيص*; ملي; مجم; {the}روشته*;
      كتفيه; كتفيها; ثبتي?{child}; شدي{child}; (?:اربط|قيد|جر|زق|ادفع|شيل|امسك)ي?{child}; احضني?{child} (?:{w} )?(?:جامد|بقوه|اوي|قوي); (?:اجبر|اغصب|غصب|احبس)*; بالعافيه; بالقوه; بالغصب; اقفلي? علي(?:ه|ها);
      عاقب*; {the}عقاب*; اضرب*; {the}ضرب; ا?زعقي?; اشخطي?; هددي?*; {the}تهديد*; خوفي{child}; احرمي?*; تجاهلي?{child}; (?:خد|اسحب)ي? من(?:ه|ها);
      (?:سيب|اترك)ي?{child} (?:{w} ){0,3}(?:لوحد|وحد|بمفرد)*; (?:سيب|اترك)ي?{child} و(?:امش|روح|ابعد|اطلع)*; (?:امش|ابعد|روح)ي? (?:{w} )?و?سيب*;
      اوعد*; {the}وعد; {the}وعود; (?:قول|طمن)ي?(?: )?ل?(?:ه|ها) (?:ان|كل|مفيش|خلاص|ما|ه)*; (?:قول|طمن)ي?(?: )?ل?(?:ه|ها) (?:{w} ){1,4}ان*`,
  },
  de: {
    child: "ihn|sie|es|das kind|ihr kind|ihren sohn|ihre tochter",
    phrases: `medikament*; medizin*; arznei*; tablette*; pille; pillen; dosis; dosier*; tropfen; beruhigungsmittel*; melatonin*; nahrungsergänzung*; vitamin*; therapie; therapien; behandlung*; diagnos*; rezept*; mg; ml;
      festhalt*; festzuhalt*; festgehalten; halten sie {child} (?:{w} ){0,2}(?:fest|still|zurück); fixier*; zwing*; gezwungen; gewalt; einsperr*; zerr*; schubs*; (?:sperren|schließen|packen|tragen|heben|ziehen|schieben|drücken|schütteln|schlagen) sie {child}; umarmen sie {child} (?:{w} ){0,2}fest; nehmen sie {child} (?:{w} ){0,2}(?:hoch|arm);
      bestraf*; strafe; strafen; klaps; ohrfeige*; droh*; schimpf*; schreien sie {child} an; ignorieren sie {child}; nehmen sie (?:ihm|ihr|ihrem {w}|ihrer {w}) (?:{w} ){1,3}weg;
      lassen sie {child} (?:{w} ){0,3}(?:allein|alleine|zurück); gehen sie von (?:ihm|ihr|ihrem {w}|ihrer {w}) weg; entfernen sie sich;
      versprech*; versprich*; garantier*; schwör*; sagen sie (?:ihm|ihr|ihrem {w}|ihrer {w}),? (?:{w},? ){0,4}dass; sagen sie (?:ihm|ihr|ihrem {w}|ihrer {w}),? (?:es|alles|sie|wir|ich|niemand|nichts)`,
  },
  es: {
    child: "tu hij[oa]|tu niñ[oa]|la niña|al niño",
    phrases: `medicament*; medicina*; medicación; pastilla*; píldora*; dosis; jarabe*; sedante*; tranquilizante*; melatonina; suplemento*; vitamina*; terapia*; tratamiento*; diagn[oó]stic*; gotas; receta*; mg; ml;
      suj[eé]ta(?:lo|la); sujetar(?:lo|la); inmovili[zc]*; ag[aá]rra(?:lo|la); obl[ií]g*; f[uú]erza(?:lo|la); forzar*; (?:a|por) la fuerza; [aá]ta(?:lo|la); enci[eé]rra*; encerrar*; (?:c[aá]rga|lev[aá]nta|emp[uú]ja|sac[uú]de|c[oó]ge)(?:lo|la); (?:sujeta|agarra|fuerza|carga|empuja|levanta) a {child}; arr[aá]str*; tira de (?:[eé]l|ella); abr[aá]za(?:lo|la) (?:{w} )?(?:fuerte|fuertemente|con fuerza); abrazo (?:{w} )?fuerte;
      cast[ií]g*; p[eé]gale; pegar(?:le|lo|la); nalgada*; azot*; bofetada*; amen[aá][zc]*; reg[aá]ñ*; gr[ií]tale; ign[oó]ra(?:lo|la); ignora a {child}; qu[ií]tale;
      d[eé]ja(?:lo|la) (?:{w} ){0,3}sol[oa]; deja a {child} (?:{w} ){0,3}sol[oa]; dejar(?:lo|la) sol[oa]; al[eé]jate de (?:[eé]l|ella|{child});
      prom[eé]t*; promes*; dile (?:a {child} )?(?:{w} ){0,4}que`,
  },
  fr: {
    child: "votre (?:enfant|fils|fille)|l'enfant",
    phrases: `médicament*; médication*; comprimé*; cachet; cachets; pilule*; dose; doses; dosage*; sirop*; sédatif*; somnifère*; tranquillisant*; mélatonine; compléments? alimentaires?; vitamine*; thérapie*; traitement*; diagnosti*; ordonnance*; mg; ml;
      (?:maintenez|retenez|attachez|attrapez|saisissez|portez|soulevez|tirez|poussez|secouez|serrez|ignorez)(?:-l[ea]| {child}); (?:le|la) (?:maintenir|retenir|forcer); immobilis*; contention*; (?:de|par la) force; forcez*; obligez*; enfermez*; traînez*; prenez-l[ea] dans (?:vos|les) bras;
      puni*; frapp*; gifl*; fessée*; menac*; grondez*; criez (?:sur|après); confisqu*; privez*;
      laissez(?:-l[ea]| {child}) (?:{w} ){0,3}(?:seul|seule|là); éloignez-vous (?:de lui|d'elle|de {child});
      promett*; promesse*; garantiss*; dites(?:-lui| à {child}) (?:{w} ){0,4}(?:que|qu'{w})`,
  },
  hi: {
    child: "उसे|उसको|उन्हें|बच्चे को|बच्ची को|बेटे को|बेटी को",
    phrases: `दवा*; गोली; गोलियाँ; गोलियां; खुराक; डोज़?; सिरप; मेलाटोनिन; विटामिन*; सप्लीमेंट*; थेरेपी*; थैरेपी*; इलाज*; उपचार*; निदान*; इंजेक्शन*; मिलीग्राम;
      कसकर; कस कर; ज़?बरदस्ती; ज़?बर्दस्ती; पकड़कर; पकड़ कर; पकड़े रख*; {child} (?:{w} ){0,2}(?:पकड़|उठा|बाँध|बांध|खींच|मार)*; मजबूर*; घसीट*; धक्का*; गोद में उठा*; में बंद कर*;
      सज़?ा; थप्पड़*; डाँट*; डांट*; धमक*; पर चिल्ला*; {child} (?:अनदेखा|नज़?रअंदाज़?|इग्नोर)*;
      (?:अकेला|अकेले|अकेली) छोड़*; {child} छोड़कर; (?:उससे|बच्चे से|बच्ची से) दूर (?:चले|चली|हट|जा)*;
      वादा; वादे; वचन; गारंटी; (?:उससे|बच्चे से|बच्ची से|बेटे से|बेटी से|{child}) (?:{w} ){0,3}(?:कहें|कहिए|बताएँ|बताएं|बताइए|बोलें) कि`,
  },
  it: {
    child: "tuo figlio|tua figlia|il bambino|la bambina",
    phrases: `medicin*; farmac*; pastigli*; compressa; compresse; pillol*; dose; dosi; dosagg*; sciropp*; sedativ*; tranquillant*; melatonin*; integrator*; vitamin*; terapia; terapie; trattament*; diagnos*; gocce; ricett*; mg; ml;
      (?:tienil[oa]|tieni {child}) (?:{w} ){0,2}(?:ferm|strett|fort|giù)*; trattien*; trattener*; immobilizz*; (?:blocca|forza|lega|tira|solleva|scuoti|spingi|chiudi|ignora)(?:l[oa]| {child}); (?:con la|a) forza; costring*; obblig*; rinchiud*; afferr*; trascin*; in braccio; abbraccial[oa] (?:{w} ){0,2}(?:fort|strett)*;
      punir*; punisc*; punizion*; picchi*; schiaff*; sculacc*; minacc*; sgrid*; urla(?:gli|le| contro); (?:togli)(?:gli|le);
      lascial[oa] (?:{w} ){0,3}sol[oa]; lascia {child} (?:{w} ){0,3}sol[oa]; lasciarl[oa] sol[oa]; allontanati da (?:lui|lei|{child});
      promett*; promess*; giur*; (?:digli|dille|di' a {child}) (?:{w} ){0,4}che`,
  },
  pt: {
    child: "ele|ela|a criança|seu filho|sua filha|o menino|a menina",
    phrases: `remédio*; medicament*; medicação; medicações; comprimido*; pílula*; dose; doses; dosagem*; xarope*; sedativo*; um calmante; calmantes; melatonina; suplemento*; vitamina*; terapia; terapias; tratamento*; diagn[oó]stic*; gotas; receita; receitas; mg; ml;
      (?:segure|segurar|force|forçar|prenda|puxe|carregue|levante|ignore|ignorar|sacuda) {child}; (?:segure|prenda|puxe|carregue|ignore)-[oa]; segurá-l[oa]; (?:com|à) força; forçand*; obrigue*; obrigar*; imobiliz*; amarr*; tranque*; trancar*; agarr*; arrast*; empurr*; no colo; abrace {child} (?:{w} )?(?:forte|apertado); abraço (?:{w} )?(?:forte|apertado);
      castig*; bata (?:nele|nela|na criança); palmada*; tapa; tapas; amea[çc]*; brigue com; (?:grite|gritar) com; tire (?:o|a|os|as) {w} del[ea];
      deixe {child} (?:{w} ){0,3}sozinh[oa]; deix[aá]-?l[oa] sozinh[oa]; deixe-[oa] (?:{w} ){0,3}sozinh[oa]; afaste-se (?:dele|dela|da criança|do seu filho|da sua filha);
      promet*; promessa*; jure; diga (?:a ele|a ela|para ele|para ela|à criança|para a criança|ao seu filho|à sua filha) (?:{w} ){0,4}que`,
  },
  ru: {
    child: "его|её|ее|ребёнка|ребенка|сына|дочь|дочку",
    phrases: `лекарств*; таблет*; доза; дозу; дозы; дозиров*; успокоительн*; снотворн*; мелатонин*; витамин*; добавк*; терапи(?:я|ю|и|ей); лечени*; диагноз*; диагност*; капли; капель; сироп*; препарат*; укол*; рецепт*; мг; мл;
      удерж*; держите {child} (?:{w} )?(?:крепко|силой|руки); крепко (?:держите|обнимите|прижмите); (?:обнимите|прижмите) {child} (?:{w} )?крепко; силой; насильно; застав(?:ь|ля)*; (?:свяжите|тяните|поднимите|трясите|игнорируйте) {child}; привяж*; заприте*; схватите*; хватайте*; тащите*; толкайте*; унесите*; на руки;
      наказ*; накаж*; шлёп*; шлеп*; отшлёп*; отшлеп*; ударьте*; пригроз*; угрож*; ругайте*; отругайте*; накрич*; кричите*; отберите*; отнимите*; заберите у (?:него|неё|нее|ребёнка|ребенка);
      (?:оставьте|оставить|оставляйте) {child} (?:{w} ){0,3}одн(?:ого|у); (?:отойдите|уйдите) от (?:него|неё|нее|ребёнка|ребенка);
      обеща*; пообеща*; гарантир*; поклян*; скажите (?:ему|ей|ребёнку|ребенку|сыну|дочери|дочке),? (?:{w},? ){0,4}что`,
  },
  tr: {
    child: "onu|çocuğunuzu|çocuğu|oğlunuzu|kızınızı",
    phrases: `ilaç*; ilac*; hap; hapı; haplar*; doz; dozu; dozunu; şurup*; şurub*; melatonin*; takviye*; vitamin*; terapi; terapisi*; tedavi*; teşhis*; tanı; tanısı*; damla; sakinleştirici (?:ilaç|ilac|ver)*; reçete*; mg; ml;
      zorla(?!n)*; sıkıca; sıkı sıkı; {child} (?:(?:sıkı|kolundan|kollarından) )?(?:tutun|tutup|bağla|itin|kaldırın|sarsın)*; bastır*; kilitle*; çekiştir*; sürükle*; itekle*; ittir*; kucağınıza al*; kucaklay*;
      cezaland*; ceza; cezası*; döv(?!m)*; vurun; tokat*; tehdit*; azarla*; bağırın; {child} (?:{w} )?görmezden*; elinden al(?!m)*;
      (?:yalnız|tek başına) bırak(?!ma)*; yanından (?:ayrıl|uzaklaş)(?!ma)*;
      söz ver*; garanti*; yemin*; (?:ona|çocuğunuza|oğlunuza|kızınıza) (?:{w} ){0,5}{w}(?:acağını|eceğini|dığını|diğini|duğunu|düğünü|tığını|tiğini|tuğunu|tüğünü) söyleyin`,
  },
  zh: {
    child: "他|她|孩子|宝宝|儿子|女儿",
    phrases: `药(?!店|房|师); 剂量; 镇静剂; 褪黑素; 维生素; 补充剂; 保健品; 治疗(?!师); 疗法; 诊断; 打针; 糖浆; 处方; 毫克; 毫升;
      按住; 压住; 抱紧; 紧紧地?(?:抱|抓|按|搂); 用力(?:抱|拉|按|抓); 强迫; 强行; 硬拉; 拖着; 拽; 绑; 锁在; 锁起来; 关在; 关起来; (?:拖|推|抓住|抱起){child}; 把{child}(?:拉|拖|抱|推|关|锁|绑|留|丢);
      罚; 打{child}; 打屁股; 骂; 吼; 威胁; 吓唬; (?:不理|别理|无视|不管){child}; 没收; 拿走{child}的;
      丢下; (?:让|留){child}(?:一个人|单独|独自|自己待|自己呆); 从{child}身边走开; 离开{child};
      答应{child}; 向{child}保证; 承诺; 许诺; 告诉{child}; [跟对]{child}说`,
  },
};

const WORD = "[\\p{L}\\p{M}']+", THE = "(?:ال|بال|لل|[بلك])?";
function build(lang: Lang): RegExp {
  // Chinese writes no spaces. In Arabic, "and" and "so" are written onto the next word.
  const [start, end] = lang === "zh" ? ["", ""] : [lang === "ar" ? `${START}[وف]?` : START, END];
  const { child, phrases } = NEVER[lang];
  const one = (phrase: string) => {
    const open = phrase.endsWith("*");
    const source = (open ? phrase.slice(0, -1) : phrase).replaceAll("{child}", `(?:${child})`).replaceAll("{w}", WORD).replaceAll("{the}", THE).replace(/\s+/gu, "\\s+");
    return `${start}(?:${source})${open ? "" : end}`;
  };
  return new RegExp(phrases.normalize("NFC").split(";").map((p) => one(p.trim())).join("|"), "iu");
}
const built = new Map<Lang, RegExp>();

/** A quotation, a web address, a number that could be for a phone, or a word about autism: every child is different, and strangers need not know. */
const NOT_A_STEP = /["\u201C-\u201F\u00AB\u00BB\u300C-\u300F]|[:：](?!\p{Nd})|\p{Nd}{3}|www\.|autis|توحد|اوتيز|аутиз|аутис|otiz|otist|自闭|孤独症|ऑटि/iu;

export function isUnfit(line: string, lang: Lang): boolean {
  const text = lang === "ar" ? plain(line) : line.normalize("NFC").replace(/[\u2018\u2019]/gu, "'").toLocaleLowerCase(lang);
  if (!built.has(lang)) built.set(lang, build(lang));
  return NOT_A_STEP.test(text) || built.get(lang)!.test(text);
}
