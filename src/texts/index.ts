import type { Added } from "../core/langs";
import type { Texts } from "./shape";
import * as de from "./de";
import * as es from "./es";
import * as fr from "./fr";
import * as hi from "./hi";
import * as it from "./it";
import * as pt from "./pt";
import * as ru from "./ru";
import * as tr from "./tr";
import * as zh from "./zh";

/**
 * One line per part of the site. A new language is one file, and its name on each line here.
 * The build puts all of them in one script that every page loads: about 110 KB compressed for these nine.
 */
type By<K extends keyof Texts> = Readonly<Record<Added, Texts[K]>>;
export const lines: By<"lines"> = { de: de.lines, es: es.lines, fr: fr.lines, hi: hi.lines, it: it.lines, pt: pt.lines, ru: ru.lines, tr: tr.lines, zh: zh.lines };
export const situations: By<"situations"> = { de: de.situations, es: es.situations, fr: fr.situations, hi: hi.situations, it: it.situations, pt: pt.situations, ru: ru.situations, tr: tr.situations, zh: zh.situations };
export const requests: By<"requests"> = { de: de.requests, es: es.requests, fr: fr.requests, hi: hi.requests, it: it.requests, pt: pt.requests, ru: ru.requests, tr: tr.requests, zh: zh.requests };
export const words: By<"words"> = { de: de.words, es: es.words, fr: fr.words, hi: hi.words, it: it.words, pt: pt.words, ru: ru.words, tr: tr.words, zh: zh.words };
export const examples: By<"examples"> = { de: de.examples, es: es.examples, fr: fr.examples, hi: hi.examples, it: it.examples, pt: pt.examples, ru: ru.examples, tr: tr.examples, zh: zh.examples };
export const changeExamples: By<"changeExamples"> = { de: de.changeExamples, es: es.changeExamples, fr: fr.changeExamples, hi: hi.changeExamples, it: it.changeExamples, pt: pt.changeExamples, ru: ru.changeExamples, tr: tr.changeExamples, zh: zh.changeExamples };
export const heads: By<"heads"> = { de: de.heads, es: es.heads, fr: fr.heads, hi: hi.heads, it: it.heads, pt: pt.heads, ru: ru.heads, tr: tr.heads, zh: zh.heads };
export const shell: By<"shell"> = { de: de.shell, es: es.shell, fr: fr.shell, hi: hi.shell, it: it.shell, pt: pt.shell, ru: ru.shell, tr: tr.shell, zh: zh.shell };
export const evenings: By<"evenings"> = { de: de.evenings, es: es.evenings, fr: fr.evenings, hi: hi.evenings, it: it.evenings, pt: pt.evenings, ru: ru.evenings, tr: tr.evenings, zh: zh.evenings };
export const people: By<"people"> = { de: de.people, es: es.people, fr: fr.people, hi: hi.people, it: it.people, pt: pt.people, ru: ru.people, tr: tr.people, zh: zh.people };
export const questions: By<"questions"> = { de: de.questions, es: es.questions, fr: fr.questions, hi: hi.questions, it: it.questions, pt: pt.questions, ru: ru.questions, tr: tr.questions, zh: zh.questions };
export const missing: By<"missing"> = { de: de.missing, es: es.missing, fr: fr.missing, hi: hi.missing, it: it.missing, pt: pt.missing, ru: ru.missing, tr: tr.missing, zh: zh.missing };
export const checker: By<"checker"> = { de: de.checker, es: es.checker, fr: fr.checker, hi: hi.checker, it: it.checker, pt: pt.checker, ru: ru.checker, tr: tr.checker, zh: zh.checker };
export const childCards: By<"childCards"> = { de: de.childCards, es: es.childCards, fr: fr.childCards, hi: hi.childCards, it: it.childCards, pt: pt.childCards, ru: ru.childCards, tr: tr.childCards, zh: zh.childCards };
export const addLine: By<"addLine"> = { de: de.addLine, es: es.addLine, fr: fr.addLine, hi: hi.addLine, it: it.addLine, pt: pt.addLine, ru: ru.addLine, tr: tr.addLine, zh: zh.addLine };
export const change: By<"change"> = { de: de.change, es: es.change, fr: fr.change, hi: hi.change, it: it.change, pt: pt.change, ru: ru.change, tr: tr.change, zh: zh.change };
export const guidance: By<"guidance"> = { de: de.guidance, es: es.guidance, fr: fr.guidance, hi: hi.guidance, it: it.guidance, pt: pt.guidance, ru: ru.guidance, tr: tr.guidance, zh: zh.guidance };
export const cards: By<"cards"> = { de: de.cards, es: es.cards, fr: fr.cards, hi: hi.cards, it: it.cards, pt: pt.cards, ru: ru.cards, tr: tr.cards, zh: zh.cards };
export const asks: By<"asks"> = { de: de.asks, es: es.asks, fr: fr.asks, hi: hi.asks, it: it.asks, pt: pt.asks, ru: ru.asks, tr: tr.asks, zh: zh.asks };
export const signIn: By<"signIn"> = { de: de.signIn, es: es.signIn, fr: fr.signIn, hi: hi.signIn, it: it.signIn, pt: pt.signIn, ru: ru.signIn, tr: tr.signIn, zh: zh.signIn };
export const medicine: By<"medicine"> = { de: de.medicine, es: es.medicine, fr: fr.medicine, hi: hi.medicine, it: it.medicine, pt: pt.medicine, ru: ru.medicine, tr: tr.medicine, zh: zh.medicine };
export const guest: By<"guest"> = { de: de.guest, es: es.guest, fr: fr.guest, hi: hi.guest, it: it.guest, pt: pt.guest, ru: ru.guest, tr: tr.guest, zh: zh.guest };
export const evidence: By<"evidence"> = { de: de.evidence, es: es.evidence, fr: fr.evidence, hi: hi.evidence, it: it.evidence, pt: pt.evidence, ru: ru.evidence, tr: tr.evidence, zh: zh.evidence };
