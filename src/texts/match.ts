/** For writing word lists. A word begins after anything that is not a letter, in any script. "\b" only knows a to z. */
export const START = "(?<![\\p{L}\\p{M}])", END = "(?![\\p{L}\\p{M}])";
/** Words that begin like this. The text is compared in its NFC form, so the list has to be in it too: Hindi has letters with two spellings. */
export const stem = (s: string) => new RegExp(`${START}(?:${s.normalize("NFC")})`, "iu");
/** These words, whole. */
export const word = (s: string) => new RegExp(`${START}(?:${s.normalize("NFC")})${END}`, "iu");
export const any = (...parts: RegExp[]) => new RegExp(parts.map((p) => p.source).join("|"), "iu");
