/** Every language the site speaks. Arabic and English came first and have rules of their own. Each of the others is one file in src/texts. */
export const LANGS = ["ar", "en", "de", "es", "fr", "hi", "it", "pt", "ru", "tr", "zh"] as const;
/** The ones a visitor can choose. The other nine are first drafts that no speaker has read, so they wait here. */
export const SHOWN = ["ar", "en"] as const satisfies readonly (typeof LANGS)[number][];
export const isShown = (v: unknown): v is Lang => (SHOWN as readonly unknown[]).includes(v);
export type Lang = (typeof LANGS)[number];
export type Added = Exclude<Lang, "ar" | "en">;
export const isLang = (v: unknown): v is Lang => (LANGS as readonly unknown[]).includes(v);
export const isAdded = (l: Lang): l is Added => l !== "ar" && l !== "en";

/** Each one is written the way its own speakers write it, so it can be found from any other. */
export const NAMES: Record<Lang, string> = {
  ar: "عربي", en: "English", de: "Deutsch", es: "Español", fr: "Français", hi: "हिन्दी", it: "Italiano", pt: "Português", ru: "Русский", tr: "Türkçe", zh: "中文",
};
/** For dates and times. */
export const LOCALES: Record<Lang, string> = {
  ar: "ar-EG", en: "en-GB", de: "de-DE", es: "es-ES", fr: "fr-FR", hi: "hi-IN", it: "it-IT", pt: "pt-BR", ru: "ru-RU", tr: "tr-TR", zh: "zh-CN",
};
export const HOUR12: ReadonlySet<Lang> = new Set<Lang>(["ar", "en", "hi"]);
export const dirOf = (l: Lang) => (l === "ar" ? "rtl" : "ltr");
/** In these, a sentence changes with who speaks and who listens. */
export const GENDERED: ReadonlySet<Lang> = new Set<Lang>(["ar", "hi"]);

/** One entry of a table, in each of the added languages. */
export const inEach = <K extends string>(table: Readonly<Record<Added, Readonly<Record<K, string>>>>, key: K) =>
  Object.fromEntries((Object.keys(table) as Added[]).map((l) => [l, table[l][key]])) as Record<Added, string>;

const SCRIPTS: readonly (readonly [RegExp, Lang])[] = [[/[\u0600-\u06FF]/u, "ar"], [/\p{Script=Devanagari}/u, "hi"], [/\p{Script=Cyrillic}/u, "ru"], [/\p{Script=Han}/u, "zh"]];
const small = (words: string): ReadonlySet<string> => new Set(words.split(" "));
/** Small words that turn up in almost any sentence. An apostrophe ends a word here: "won't" is "won" and "t". */
const SMALL: Partial<Record<Lang, ReadonlySet<string>>> = {
  en: small("a an the is are am be been was were will would can could do does don doesn did didn not won isn aren ll re ve you your i we he she they it me my our us them their his her to of and or but if when for with at in on from there this that what who how no so as by up out has have again today tomorrow going go"),
  de: small("der die das den dem des ein eine einen einem einer und oder aber ist sind bin war wird werden wirst kann kannst können nicht kein keine keinen ich du er sie es wir ihr mir dir mich dich uns mein meine dein deine deinen deinem unser zu zum zur im in am an auf aus bei mit nach von vor für über um bis wenn ob dass wie was wer noch schon sehr heute morgen hat haben habe"),
  es: small("el la los las un una unos unas y o pero es son soy está están estar será va van voy vamos no ni yo tú él ella nosotros ellos me te se nos lo le les mi mis tu tus su sus de del a al en con por para sin que qué si cuando como más muy hay ha he hoy mañana puedes puede"),
  fr: small("le la les un une des du de et ou mais est sont suis es sera seront va vais vas vont on je tu il elle nous vous ils elles me te se ne pas plus mon ma mes ton ta tes son sa ses notre votre à au aux en dans sur avec pour par sans que qui quand si ce ça cette c d j l n qu y a ai as ont été oui où peux peut très demain"),
  it: small("il lo la i gli le un uno una e o ma è sono sei sarò sarà saranno ho ha hai va vado andiamo vanno non né io tu lui lei noi voi loro mi ti si ci vi me ce ne se mio mia miei tuo tua tuoi suo sua di del dello della dei delle a al alla ai in nel nella con te per da dal su che chi quando se come più molto c l puoi può domani"),
  pt: small("o a os as um uma e ou mas é são está estão estou sou será vai vão vou vamos não nem eu você ele ela nós eles elas me te se nos meu minha seu sua teu tua de do da dos das ao à em no na nas com por para pra sem que quem quando como mais muito tem amanhã pode"),
  tr: small("ve veya ama bir bu şu o da de mi mı mu mü ne kim nasıl için ile gibi kadar çok daha en değil var yok ben sen biz siz onlar bana sana bize beni seni benim senin bizim saat zaman sonra önce eğer olacak olabilir yarın bugün gün hiç her"),
};

/** The language of a text, whatever language the page is in. These share the Latin letters, so small words decide, and `near` when they cannot. */
export function langOf(text: string, near: Lang = "en"): Lang {
  const script = SCRIPTS.find(([re]) => re.test(text));
  if (script) return script[1];
  const words = text.toLowerCase().match(/[\p{L}\p{M}]+/gu) ?? [];
  const score = (l: Lang) => words.filter((w) => SMALL[l]!.has(w)).length;
  let best: Lang = SMALL[near] ? near : "en";
  for (const l of Object.keys(SMALL) as Lang[]) if (score(l) > score(best)) best = l;
  return best;
}
