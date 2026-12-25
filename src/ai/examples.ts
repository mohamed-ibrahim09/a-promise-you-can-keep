import type { Added } from "../core/langs";
import type { Claim, Gender, Lang } from "../core/types";
import { examples } from "../texts";

/** Labels written by hand and stored, so the examples never need the AI. One with a "child" fits only a girl, or only a boy. */
export const EXAMPLES: readonly { lang: Lang; child?: Gender; text: string; claims: Claim[] }[] = [
  { lang: "en", text: "I promise the guests leave at nine.",
    claims: [{ text: "the guests leave at nine", type: "END", controller: "other", certainty: "flat" }] },
  { lang: "en", text: "The haircut won't hurt.",
    claims: [{ text: "The haircut won't hurt", type: "PAIN", controller: "nobody", certainty: "flat" }] },
  { lang: "en", text: "Auntie said she will try to be quiet. You don't have to say hello.",
    claims: [
      { text: "Auntie said she will try to be quiet", type: "NOISE", controller: "other", certainty: "hedged" },
      { text: "You don't have to say hello", type: "COMFORT", controller: "parent", certainty: "flat" }] },
  { lang: "ar", text: "أوعدك إن الضيوف هيمشوا الساعة تسعة.",
    claims: [{ text: "الضيوف هيمشوا الساعة تسعة", type: "END", controller: "other", certainty: "flat" }] },
  { lang: "ar", text: "الحلاقة مش هتوجعك خالص.",
    claims: [{ text: "الحلاقة مش هتوجعك خالص", type: "PAIN", controller: "nobody", certainty: "flat" }] },
  { lang: "ar", child: "m", text: "خالتو قالت هتحاول تتكلم بصوت واطي. مش لازم تسلم على حد.",
    claims: [
      { text: "خالتو قالت هتحاول تتكلم بصوت واطي", type: "NOISE", controller: "other", certainty: "hedged" },
      { text: "مش لازم تسلم على حد", type: "COMFORT", controller: "parent", certainty: "flat" }] },
  { lang: "ar", child: "f", text: "خالتو قالت هتحاول تتكلم بصوت واطي. مش لازم تسلمي على حد.",
    claims: [
      { text: "خالتو قالت هتحاول تتكلم بصوت واطي", type: "NOISE", controller: "other", certainty: "hedged" },
      { text: "مش لازم تسلمي على حد", type: "COMFORT", controller: "parent", certainty: "flat" }] },
  ...(Object.keys(examples) as Added[]).flatMap((lang) => examples[lang].map((e) => ({ lang, ...e }))),
];

export const storedExample = (text: string) => EXAMPLES.find((e) => e.text === text.trim());
