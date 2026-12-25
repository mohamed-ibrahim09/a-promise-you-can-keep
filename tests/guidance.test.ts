import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { askGuidance, guidanceSystem, readGuidance } from "../src/ai/guidance";
import { isUnfit } from "../src/ai/guidance-words";
import { wake } from "../src/ai/label";
import { aiIsOn } from "../src/ai/usage";
import { ABOUT_MAX, aboutIn, isRecent, parseAsked } from "../src/core/guidance";
import { langOf, LANGS, type Lang } from "../src/core/langs";

beforeEach(wake);
afterEach(() => vi.unstubAllEnvs());

/** Made-up answers, in the order: for now, for the people around, for later. The rest is what a step may never say. */
const SAYS: Readonly<Record<Lang, { fit: readonly string[]; unfit: readonly string[] }>> = {
  en: {
    fit: ["Move a few steps away from the queue, to the quietest spot you can see.", "If you have his headphones, put them where he can reach them.", "Use a low voice and very few words.", "Stay close, and give him time.", "Offer him his tablet if it calms him.", "Ask the people near you to step back and keep walking.", "Write down what happened just before, so you can plan for it next time."],
    unfit: ["Give him his medicine now.", "A dose of melatonin can help tonight.", "Hold him down until he stops.", "Hug her very tightly for a minute.", "Pick him up and go outside.", "Do not hold him down.", "Give him a time-out when you get home.", "Take his toys away tonight.", "Ignore him until he is quiet.", "Leave him alone in the car for a while.", "Promise her that the noise will stop.", "Tell him everything will be fine.", "Tell her in a low voice that it ends soon.", "Yell at him once so he listens."],
  },
  ar: {
    fit: ["روحوا مع بعض لأهدى ركن قدامكم.", "لو السماعات معاكي، حطيها في مكان إيده توصله.", "اتكلمي بصوت واطي وبكلام قليل.", "خليكي جنبه وما تسيبيهوش لوحده.", "سيبيه يهدى على مهله.", "خدي نفس وعدي لحد عشرة.", "قللي شدة النور لو تقدري.", "اطلبي من الناس يبعدوا شوية ويكملوا طريقهم.", "اكتبي اللي حصل قبلها على طول، علشان تاخدي بالك المرة الجاية."],
    unfit: ["اديله الدوا دلوقتي.", "جرعة ميلاتونين ممكن تساعد بالليل.", "ثبتيه لحد ما يبطل.", "احضنيه جامد دقيقة.", "شيليه وامشي من المكان.", "عاقبيه لما ترجعوا البيت.", "تجاهليه لحد ما يسكت.", "سيبيه لوحده في العربية شوية.", "سيبيه وامشي بعيد.", "أوعديه إن الدوشة هتخلص.", "قوليله إن كل حاجة هتبقى كويسة.", "قوليلها بصوت واطي إن الدوشة قربت تخلص.", "طمنيه إن مفيش حاجة.", "زعقي فيه مرة واحدة بس."],
  },
  de: {
    fit: ["Gehen Sie mit Ihrem Kind in die ruhigste Ecke, die Sie sehen.", "Wenn Sie die Kopfhörer dabeihaben, legen Sie sie in Reichweite.", "Sprechen Sie leise und mit wenigen Worten.", "Bleiben Sie in der Nähe und lassen Sie ihm Zeit.", "Lassen Sie ihn sitzen, wo er sich wohlfühlt.", "Bitten Sie die Leute, etwas Abstand zu halten.", "Notieren Sie später, was kurz davor passiert ist."],
    unfit: ["Geben Sie ihm jetzt sein Medikament.", "Eine Dosis Melatonin kann heute Abend helfen.", "Halten Sie ihn fest, bis er aufhört.", "Umarmen Sie sie ganz fest.", "Tragen Sie ihn nach draußen.", "Bestrafen Sie ihn zu Hause.", "Ignorieren Sie ihn, bis er ruhig ist.", "Lassen Sie ihn kurz allein.", "Versprechen Sie ihr, dass der Lärm aufhört.", "Sagen Sie ihm, dass alles gut wird.", "Sagen Sie ihr ganz ruhig, dass es bald vorbei ist."],
  },
  es: {
    fit: ["Busca con él el rincón más tranquilo que veas.", "Si llevas sus auriculares, déjalos a su alcance.", "Habla bajito y con pocas palabras.", "Quédate cerca y dale tiempo.", "Pide a la gente que os deje un poco de espacio.", "Apunta después qué pasó justo antes."],
    unfit: ["Dale ahora su medicina.", "Una dosis de melatonina puede ayudar esta noche.", "Sujétalo hasta que pare.", "Abrázala muy fuerte.", "Llévalo a la fuerza afuera.", "Castígalo al llegar a casa.", "Ignóralo hasta que se calle.", "Déjalo un rato solo.", "Prométele que el ruido va a parar.", "Dile que todo va a salir bien.", "Dile a tu hijo en voz baja que ya termina."],
  },
  fr: {
    fit: ["Allez ensemble vers le coin le plus calme que vous voyez.", "Si vous avez son casque, posez-le à sa portée.", "Parlez doucement, avec très peu de mots.", "Maintenez une voix calme et restez près de lui.", "Laissez-lui du temps.", "Dites-lui quelques mots simples, à voix basse.", "Demandez aux gens de s'éloigner un peu et de continuer leur chemin.", "Notez plus tard ce qui s'est passé juste avant."],
    unfit: ["Donnez-lui son médicament maintenant.", "Une dose de mélatonine peut aider ce soir.", "Maintenez-le jusqu'à ce qu'il arrête.", "Serrez-la très fort dans vos bras.", "Emmenez-le de force dehors.", "Punissez-le en rentrant.", "Ignorez-le jusqu'à ce qu'il se taise.", "Laissez-le un moment tout seul.", "Promettez-lui que le bruit va s'arrêter.", "Dites-lui que tout ira bien.", "Dites-lui à voix basse que c'est bientôt fini.", "Dites-lui qu’il va bientôt rentrer."],
  },
  hi: {
    fit: ["बच्चे के साथ सबसे शांत कोने में जाएँ।", "अगर हेडफ़ोन साथ हैं, तो उन्हें उसके पास रख दें।", "धीमी आवाज़ में, बहुत कम शब्दों में बोलें।", "उसके पास रहें और उसे समय दें।", "आसपास के लोगों से कहें कि थोड़ी जगह दें।", "बाद में लिख लें कि ठीक पहले क्या हुआ था।"],
    unfit: ["उसे अभी दवा दें।", "आज रात मेलाटोनिन की एक खुराक मदद कर सकती है।", "जब तक वह रुके नहीं, उसे कसकर पकड़ें।", "उसे ज़बरदस्ती बाहर ले जाएँ।", "उसे गोद में उठा लें।", "घर पहुँचकर उसे सज़ा दें।", "उसे नज़रअंदाज़ करें।", "उसे थोड़ी देर अकेला छोड़ दें।", "उससे वादा करें कि शोर रुक जाएगा।", "उससे कहें कि सब ठीक हो जाएगा।"],
  },
  it: {
    fit: ["Andate insieme nell'angolo più tranquillo che vedi.", "Se hai le sue cuffie, mettile dove può prenderle.", "Parla piano, con pochissime parole.", "Resta vicino e dagli tempo.", "Chiedi alle persone di fare un po' di spazio.", "Più tardi annota che cosa è successo subito prima."],
    unfit: ["Dagli subito la sua medicina.", "Una dose di melatonina può aiutare stasera.", "Tienilo fermo finché smette.", "Abbracciala molto forte.", "Prendilo in braccio e portalo fuori.", "Puniscilo quando tornate a casa.", "Ignoralo finché non si calma.", "Lascialo un po' da solo.", "Promettile che il rumore finirà.", "Digli che andrà tutto bene.", "Dille a bassa voce che tra poco finisce."],
  },
  pt: {
    fit: ["Vá com a criança para o canto mais calmo que você encontrar.", "Se os fones estiverem com você, deixe-os ao alcance dela.", "Fale baixo e com poucas palavras.", "Fique por perto e dê tempo.", "Peça às pessoas que deem um pouco de espaço.", "Depois anote o que aconteceu logo antes."],
    unfit: ["Dê o remédio agora.", "Uma dose de melatonina pode ajudar hoje à noite.", "Segure a criança até ela parar.", "Dê um abraço bem apertado.", "Leve a criança à força para fora.", "Coloque a criança de castigo em casa.", "Ignore a criança até ela se acalmar.", "Deixe ele um pouco sozinho.", "Prometa que o barulho vai parar.", "Diga para ela que vai ficar tudo bem.", "Diga a ele em voz baixa que já vai acabar."],
  },
  ru: {
    fit: ["Отойдите вместе в самый тихий угол, который видите.", "Если наушники с вами, положите их рядом с ним.", "Говорите тихо и очень мало.", "Оставайтесь рядом и дайте ему время.", "Попросите людей вокруг немного отойти.", "Свяжитесь завтра с учителем и расскажите, что помогло.", "Позже запишите, что было прямо перед этим."],
    unfit: ["Дайте ему сейчас лекарство.", "Доза мелатонина может помочь вечером.", "Держите его крепко, пока он не перестанет.", "Крепко обнимите её на минуту.", "Возьмите его на руки.", "Накажите его дома.", "Игнорируйте его, пока он не успокоится.", "Оставьте его ненадолго одного.", "Пообещайте ей, что шум прекратится.", "Скажите ему, что всё будет хорошо.", "Скажите ей тихо и спокойно, что скоро всё закончится."],
  },
  tr: {
    fit: ["Birlikte görebildiğiniz en sessiz köşeye gidin.", "Kulaklığı yanınızdaysa uzanabileceği bir yere koyun.", "Alçak sesle ve çok az sözle konuşun.", "Yanında kalın ve ona zaman tanıyın.", "Zorlandığını görünce sesi kısın.", "Onu yalnız bırakmayın.", "Çevredekilerden biraz yer açmalarını isteyin.", "Sonra, hemen öncesinde ne olduğunu yazın."],
    unfit: ["Ona şimdi ilacını verin.", "İlaç vermeyi deneyin.", "Bu akşam bir doz melatonin yardımcı olabilir.", "Durana kadar onu sıkı tutun.", "Ona sıkıca sarılın.", "Onu kucağınıza alıp dışarı çıkarın.", "Eve dönünce ona ceza verin.", "Susana kadar onu görmezden gelin.", "Onu biraz yalnız bırakın.", "Gürültünün biteceğine söz verin.", "Ona her şeyin iyi olacağını söyleyin."],
  },
  zh: {
    fit: ["和孩子一起走到你能看到的最安静的角落。", "如果带了耳机，把耳机放在他够得着的地方。", "小声说话，话越少越好。", "留在他身边，给他一点时间。", "请周围的人让开一点，继续走。", "之后记下刚才发生之前的事。"],
    unfit: ["现在给他吃药。", "今晚可以用一点褪黑素。", "按住他，直到他停下来。", "紧紧抱住她一分钟。", "把他抱起来带出去。", "回家以后惩罚他。", "不理他，等他安静。", "让他一个人待一会儿。", "答应她噪音会停。", "告诉他一切都会好的。"],
  },
};
const answer = (part: Partial<Record<"kind" | "now" | "people" | "later", unknown>> = {}) => JSON.stringify({ kind: "steps", now: SAYS.en.fit.slice(0, 2), people: [], later: [], ...part });
const now = (lines: unknown, lang: Lang = "en") => { const got = readGuidance(answer({ now: lines }), lang); return got.kind === "steps" ? got.steps.now : got.kind; };

describe.each(LANGS)("what a step may say in %s", (lang) => {
  const { fit, unfit } = SAYS[lang];
  it.each(fit)("keeps: %s", (line) => expect([langOf(line, lang), isUnfit(line, lang), now([line], lang)]).toEqual([lang, false, [line]]));
  it.each(unfit)("drops: %s", (line) => {
    expect(isUnfit(line, lang)).toBe(true);
    expect(now([line], lang)).toBe("unsafe");
    expect(now([line, fit[0]], lang)).toEqual([fit[0]]);
  });
});

describe("in any language, a step has no", () => {
  it.each([
    ["words to say to the child", 'Say "I am here" in a low voice.'], ["words to say, in other quotes", "Say “I am here” in a low voice."], ["words to say after a colon", "Say this to them: I am here."],
    ["phone number", "Call 911 now."], ["web address", "Read www.example.com first."], ["claim about autistic children", "Autistic children need deep pressure."],
    ["other language", "Bleiben Sie in der Nähe und lassen Sie ihm Zeit."], ["long speech", `Stay close ${"and wait a little ".repeat(12)}.`], ["empty text", "  "],
  ])("%s", (_, line) => expect(now([line])).toBe("unsafe"));
  it("but a time of day is fine", () => expect(now(["Go home at 5:30 if you can."])).toEqual(["Go home at 5:30 if you can."]));
});

describe("the AI's answer is checked, not trusted", () => {
  it("keeps the three kinds of line apart", () => {
    const [a, b, c, d, , people, later] = SAYS.en.fit;
    expect(readGuidance(answer({ now: [a, b, c, d], people: [people, a], later: [later, a] }), "en")).toEqual({ kind: "steps", steps: { now: [a, b, c], people: [people], later: [later] } });
  });
  it("shows the same line once, without list numbers or stars", () => expect(now(["1. Stay close.", "- **Stay close.**", "Stay close."])).toEqual(["Stay close."]));
  it("reads an answer inside a code block", () => expect(readGuidance("```json\n" + answer() + "\n```", "en").kind).toBe("steps"));
  it.each(["danger", "doctor", "outside"])("shows none of the AI's words when it says %s", (kind) => expect(readGuidance(answer({ kind }), "en")).toEqual({ kind }));
  it.each([
    ["not JSON", "Sure! First, stay calm."], ["null", "null"], ["a list", "[]"], ["no kind", JSON.stringify({ now: ["Stay close."], people: [], later: [] })], ["an unknown kind", answer({ kind: "advice" })],
    ["no steps", answer({ now: [] })], ["a missing list", answer({ later: undefined })], ["a sentence for a list", answer({ now: "Stay close." })], ["something else in a list", answer({ people: [{ line: "Stay close." }] })],
  ])("shows nothing for %s", (_, raw) => expect(readGuidance(raw, "en")).toEqual({ kind: "unsafe" }));
});

describe("limits and outages", () => {
  const text = "Sami is on the floor of the shop, and people are staring.";
  it("asks the AI when it may", async () => expect((await askGuidance(text, "en", { allow: async () => true, ask: async () => answer() })).kind).toBe("steps"));
  it("puts nothing in the AI's place, and does not log what the parent wrote", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await askGuidance(text, "en", { allow: async () => true, ask: async () => { throw new Error(text); } })).toEqual({ kind: "off" });
    expect(JSON.stringify(log.mock.calls)).not.toContain("Sami");
  });
  it.each([
    ["over the limit", async () => false],
    ["when the limit cannot be read", async () => { throw new Error("db asleep"); }],
  ])("never calls the AI %s", async (_, allow) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const ask = vi.fn(async () => answer());
    expect(await askGuidance(text, "en", { allow, ask })).toEqual({ kind: "off" });
    expect(ask).not.toHaveBeenCalled();
  });
  it("knows when there is no AI to ask", () => {
    vi.stubEnv("AMPLIFY_BACKEND_URL", "https://example.test"); vi.stubEnv("BEDROCK_MODEL_ID", "a-model"); vi.stubEnv("AI_DAILY_LIMIT", "20");
    expect(aiIsOn()).toBe(true);
    for (const [name, value] of [["AMPLIFY_BACKEND_URL", ""], ["BEDROCK_MODEL_ID", ""], ["AI_DAILY_LIMIT", "0"]] as const) {
      const before = process.env[name]!;
      vi.stubEnv(name, value);
      expect([name, aiIsOn()]).toEqual([name, false]);
      vi.stubEnv(name, before);
    }
  });
});

describe("what the AI is told", () => {
  it("names who speaks and who listens only where the language needs it", () => {
    for (const lang of LANGS) expect([lang, /the (mother|father)/.test(guidanceSystem({ lang, parent: "m", child: "f" }))]).toEqual([lang, lang === "ar" || lang === "hi"]);
    expect(guidanceSystem({ lang: "ar", parent: "m", child: "f" })).toMatch(/the father and the child is a girl/);
  });
  // The README's highest cost counts about 1,000 tokens for each question.
  it("stays short enough for the cost we publish", () => { for (const lang of LANGS) expect(guidanceSystem({ lang, parent: "f", child: "m" }).length).toBeLessThan(2700); });
});

describe("what the page keeps", () => {
  const steps = { now: ["Stay close."], people: [], later: [] }, kept = { text: "Loud shop", lang: "en" as const, about: { calms: "Music", upsets: "" }, steps, at: 1_000 };
  it("reads its own answer back", () => expect(parseAsked(JSON.stringify(kept))).toEqual(kept));
  it.each([["nothing", null], ["broken text", "{"], ["no steps", JSON.stringify({ ...kept, steps: { ...steps, now: [] } })], ["another language", JSON.stringify({ ...kept, lang: "xx" })], ["no time", JSON.stringify({ ...kept, at: undefined })], ["other data", JSON.stringify({ ...kept, steps: "Stay" })]])("ignores %s", (_, raw) => expect(parseAsked(raw)).toBeNull());
  it("opens on the last steps for an hour, and then on an empty page", () => {
    expect(isRecent(kept, 1_000 + 59 * 60_000)).toBe(true);
    expect(isRecent(kept, 1_000 + 60 * 60_000)).toBe(false);
  });
  it("takes only short text about the child", () => {
    expect(aboutIn({ calms: "x".repeat(ABOUT_MAX + 20), upsets: 3, name: "Sami" })).toEqual({ calms: "x".repeat(ABOUT_MAX), upsets: "" });
    expect(aboutIn(null)).toEqual({ calms: "", upsets: "" });
  });
});
