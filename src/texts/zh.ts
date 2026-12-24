/** Chinese, in simplified characters. An AI wrote this, and nobody who grew up with the language has read it yet. The parent and the child are both "你". Chinese has no spaces, so the word lists here look anywhere in a sentence. */
import { PASSWORD_MIN } from "../core/limits";
import type { Texts } from "./shape";

const SAVE = "留着以后用", MINE = "我的卡片", FAILED = "没有成功。请检查网络，然后再试一次。";
const BEDROCK = "AI 开启时，你写的话会发送到 Amazon Bedrock 进行归类。我们不保存这些话。";
const BASIC = "只做了简单检查。AI 现在用不了，所以我们只查找一些特定的词，会漏掉更多内容。";

export const lines: Texts["lines"] = {
  endGuestsRoom: "我不知道客人什么时候走。你可以说再见，想什么时候回自己的房间都可以。",
  endRoom: "我不知道什么时候结束。你想什么时候回自己的房间都可以。",
  endGuestsTell: "我不知道客人什么时候走。我一知道就告诉你。",
  endTell: "我不知道什么时候结束。我一知道就告诉你。",
  noiseRoom: "到时候可能很安静，也可能很吵。如果你觉得太吵，可以回自己的房间。",
  noiseOut: "到时候可能很安静，也可能很吵。如果你觉得太吵，就告诉我，或者向我招招手，我们一起出去。",
  pain: "我不知道会不会疼。我会在你旁边。",
  touch: "可能有人想抱抱你或者亲亲你。你可以说不。我会在你旁边。",
  wait: "我不知道要等多久。等的时候我会陪着你。",
  back: "我不知道大家几点回来。我一知道就告诉你。",
  crowd: "人可能很少，也可能很多。如果你觉得人太多，就告诉我，或者向我招招手，我们一起出去。",
  liking: "我不知道别人会喜欢什么，也不知道他们想做什么。你可以和我待在一起。",
  plan: "计划是这样的：{plan}。如果计划变了，我会告诉你。",
  room: "你想什么时候回自己的房间都可以。",
  there: "我会陪着你。",
  tell: "如果有什么变化，我会告诉你。",
  out: "如果你想出去，就告诉我，或者向我招招手，我们一起出去。",
  askRoom: "孩子的房间会一直空着，孩子随时都可以进去吗？",
  askThere: "你会一直在孩子身边吗？",
  askTell: "你一知道结果，或者事情一有变化，就能告诉孩子吗？",
  askOut: "孩子一提出来，你就能陪孩子出去吗？",
  dinner: "晚饭时间和每天一样。",
  bed: "你的床和玩具都在原来的地方。",
  hello: "你不用打招呼。",
  noHugs: "有人想抱你的时候，你可以说不。",
  feelings: "你不喜欢这个变化，也没关系。你可以告诉我，也可以做给我看。",
  notGoing: "有一个地方我们平时常去。这次我们不去那里。",
  goAgain: "我一知道什么时候再去，就告诉你。",
  newPlace: "这次我们去一个不一样的地方。那里有些东西可能和平时不一样。",
  leaveWhen: "我不知道我们具体什么时候走。我一知道就告诉你。",
  visitors: "有人要来我们家。到时候可能很安静，也可能很吵。",
  helloWave: "你可以说你好，可以挥挥手，也可以什么都不做。",
  away: "有一个你平时常见到的人，这次不在。",
  newPerson: "会有一个新的人。你可能还不认识这个人。",
  noTalk: "你不用马上和这个人说话。",
  newTime: "这次的时间和平时不一样。",
  timeAgain: "如果时间又变了，我会告诉你。",
  cancelled: "我们本来有一个计划。现在取消了。",
  notYou: "这不是因为你做了什么。",
  newPlan: "如果我们有了新的计划，我会告诉你。",
  hand: "你可以拉着我的手。",
  askedQuiet: "我请一位客人说话小声一点。",
  askedNoHug: "我请一位客人打招呼的时候不抱你，也不亲你。",
  askedLeaving: "我请一位客人在走之前十分钟告诉我们。",
  saidYes: "客人说好的。",
  saidTry: "客人说会尽量。",
};
export const situations: Texts["situations"] = {
  NOT_GOING: "不去平时常去的地方", NEW_PLACE: "去不一样的地方", VISITORS: "有人来家里", PERSON_AWAY: "有人不在",
  NEW_PERSON: "新的人", TIME_MOVED: "时间变了", CANCELLED: "计划取消了", APPOINTMENT: "看医生、看牙或理发",
};
export const requests: Texts["requests"] = {
  QUIET: "来做客的时候，可以小声说话吗？",
  NO_HUG: "打招呼的时候，可以只挥挥手，不抱也不亲吗？",
  TELL_LEAVING: "可以在走之前十分钟告诉我们吗？",
};

const NUMBER = "(?:\\p{Nd}|[一二两三四五六七八九十])";
export const words: Texts["words"] = {
  promise: "(?:(?:我们?|妈妈|爸爸) ?)?(?:可以 ?)?(?:(?:向|跟|和)你)?(?:保证|答应你?|发誓|承诺|担保)|我们?(?:敢)?(?:肯定|确定|知道|觉得|认为|相信)|说好了",
  join: "然后|但是|可是|不过|而且|所以",
  kinds: [
    ["PAIN", /疼|痛(?!快)|打针|针头|疫苗|抽血|受伤|(?:没有?|不会有)(?:什么|任何)?感觉|什么感觉|感觉(?:不到|都没|也没)/u],
    ["TOUCH", /抱(?!歉|怨|着玩具)|亲(?:你|一下|亲|一口)|吻|摸|碰(?:到)?你|搂|握手|捏|挠痒/u],
    ["WAIT", new RegExp(`(?:不用|要|会|得|需要|别)等(?!一?下|会|等|你)|等(?:多久|很久|太久|${NUMBER})|排队|候诊|轮到`, "u")],
    ["CROWD", /(?:很多|好多|太多|不多|很少|没有?几个|没什么)的?(?:人|小朋友|孩子|客人)|人(?:不会|会|不|很|太|比较)*(?:很|太)?(?:多|少)(?!高兴|数)|拥挤|很挤|人山人海|没有?(?:别的)?人(?=$|[在的了，。！])/u],
    ["NOISE", /吵|安静|大声|小声|声音|噪音|喊|尖叫|音乐|轻声|鞭炮|放炮|烟花|闹(?!钟)/u],
    ["END", /走(?!路|过|廊|进|来|神|丢)|离开|回去|(?:客人|他们|大家)[^，。]{0,8}回家|结束|散场|只(?:会)?(?:待|呆|坐|住)|[不太很多]久(?!违)|(?<![不没])完(?!全|美|整)|关门|持续|(?:很快|马上|分钟|小时)就?好(?!玩|吃|看)/u],
    ["RETURN", /回来|回家|到家|(?:会|都|就)在家/u],
    ["LIKING", /喜欢|(?:会|很)爱(?!你)|好玩|开心|高兴|有意思|友好|和气|很乖|对你(?:会|都|很)*好|(?:和|跟|陪)你(?:一起)?玩|愿意|好吃/u],
    ["PLAN", /(?<![原本起出从回后以向越将])来(?!不及|得及|自)|到(?=\p{Nd}|了|我们家)|预约|约好|约了|开始|开门|接你/u],
  ],
  self: /^(?:(?:明天|今天|今晚|晚上|后天|周末|放学后|下午|早上|上午|中午)[，,]?)*(?:我们?|咱们?)(?!妈|爸|家|的)/u,
  doubt: /可能|也许|大概|应该|一般|通常|平时|(?:他|她|们|姨|叔|姑|婆|公|奶|爷|妈|爸|师|生|人)说|尽量|试试|试着|努力|希望|顺利的话|不知道|不确定|不一定|说不定/u,
  unsure: /我们?(?:还|也|真的|现在)*(?:不知道|不确定|不清楚|说不好)|我们?(?:都)?希望/u,
  guests: /客人|来宾|访客/u,
  love: "(?:我们?|妈妈|爸爸)(?:也|都|很|非常|最|永远|一直)*爱你|(?:我|妈妈|爸爸)(?:会|都|就)*(?:一直|永远)?(?:会)?(?:陪着你|陪你|在你身边|在你旁边|和你在一起)|(?:我|妈妈|爸爸)(?:很|真|非常)?为你(?:感到)?(?:骄傲|自豪)|(?:我|妈妈|爸爸)(?:没有生你的气|没生你的气|不生你的气)",
  may: "你?(?:不用|不必|不需要|可以不)(?:(?:跟|和|向|对)(?:任何人|别人|客人|大家|他们|她|他|谁))?(?:打招呼|说你好|说再见|说话|聊天|玩|一起玩|抱抱|亲亲|拥抱|握手)|(?:(?:不想(?:抱抱?|亲亲?|拥抱)|(?:有人|别人)想(?:抱|亲)(?:你?或者?(?:抱|亲))?你)(?:的时候|的话)?[，,]?)?你?(?:也)?可以说[“\"「]?不(?:要|行)?[”\"」]?",
  changes: {
    NOT_GOING: /不(?:用|能|会|再)?(?:去|上)(?:学|幼儿园|学校|课|那|公园|游泳|补习|[^，。]{0,4}(?:班|课|学|园|校|那里))|不去(?!了)|(?:学校|幼儿园)[^，。]{0,4}(?:关门|放假|停课)|停课|放假|没有?[^，。]{0,4}课|(?:待|呆|留)在家/u,
    NEW_PLACE: /(?<![不出回进过上下没]|不用|不能|不会)去(?!学校|上学|上课|幼儿园|医院|看(?:医生|牙|病)|牙科|诊所|打针|剪|理发|上班|睡觉|洗|厕所|出差|体检|了|年|吧)|旅行|旅游|搬家|酒店|宾馆|坐飞机|过夜|(?:新|别的|不同|不一样|另一个|换)(?:的|了|个)*(?:学校|家|房子|班级?|教室|地方|幼儿园)/u,
    VISITORS: /客人|来(?:我们|咱们|我)家|来家里|来做客|来看(?:我们|你)|来吃饭|来住|水管工|修理工/u,
    PERSON_AWAY: /生病|病了|请假|出差|不在(?!乎)|不(?:会|能)?来(?!得及)|加班|住院|休假/u,
    NEW_PERSON: /(?:新|别的|另一[位个]|换)(?:的|了|来|一[位个]|位|个)*(?:老师|阿姨|保姆|同学|小朋友|医生|牙医|司机|朋友|人|治疗师|教练|邻居)|代课|代班|代替|小宝宝|小弟弟|小妹妹/u,
    TIME_MOVED: new RegExp(`提前|推迟|延期|延后|晚(?:点|一点|一些|到)|早(?:点|一点|一些)|改(?:到|成|在|期|时间)|换(?:到|成|个|了)?时间|时间(?:变|改|不一样)|迟到|不是${NUMBER}+点|(?:换|改)(?:到|成|个|了)?[^，。]{0,3}天`, "u"),
    CANCELLED: /取消|不(?:办|开|搞|举行|举办)了|去不(?:成|了)/u,
    APPOINTMENT: /医生|牙医|看牙|牙科|医院|诊所|打针|疫苗|剪头发|剪发|理发|体检|看病|抽血|手术|眼科/u,
  },
};
export const examples: Texts["examples"] = [
  { text: "我保证客人九点走。", claims: [{ text: "客人九点走", type: "END", controller: "other", certainty: "flat" }] },
  { text: "剪头发不会疼。", claims: [{ text: "剪头发不会疼", type: "PAIN", controller: "nobody", certainty: "flat" }] },
  { text: "阿姨说她会尽量小声说话。你不用打招呼。", claims: [
    { text: "阿姨说她会尽量小声说话", type: "NOISE", controller: "other", certainty: "hedged" },
    { text: "你不用打招呼", type: "COMFORT", controller: "parent", certainty: "flat" }] },
];
export const changeExamples: Texts["changeExamples"] = [
  { text: "明天我们不去学校。我们去奶奶家。", situations: ["NOT_GOING", "NEW_PLACE"] },
  { text: "你的老师这周不在。会有一位新老师来。", situations: ["PERSON_AWAY", "NEW_PERSON"] },
  { text: "放学后我们要去看牙医。", situations: ["APPOINTMENT"] },
];

export const heads: Texts["heads"] = { changes: "什么会变", stays: "什么不变", ends: "什么时候结束", choice: "你来选" };
export const shell: Texts["shell"] = {
  name: "As Promised", nav: [["/", "两个晚上"], ["/check", "检查一个承诺"], ["/change", "解释一个变化"], ["/medicine", "吃药时间"], ["/cards", MINE]], tested: "我们测试了什么，漏掉了什么",
  language: "语言", skip: "跳到正文", menu: "页面",
  foot: "这些句子还是草稿。还没有自闭症专业人士审阅过，也还没有以中文为母语的人看过这份翻译，所以请不要对孩子使用。这里所有的名字和故事都是虚构的。",
};
export const evenings: Texts["evenings"] = {
  title: "客人七点来。你怎么跟孩子说？",
  lede: "在孩子听到一个承诺之前，先看看谁真的能做到。",
  typed: ["我保证", "客人九点走", "。"], who: "这件事只有客人能保证。", offer: "你可以换成这样说：",
  own: "检查你自己的承诺", see: "看看两个晚上",
  play: "同样的客人，两个晚上。", playHelp: "选一个时间，看看哪句话还是真的。",
  a: "如果你说第一句", b: "如果你说第二句",
  left: ["现在还没有人知道这是不是真的。", "九点了。客人还在聊天。", "这不是真的。优素福还在等。"],
  right: ["房间已经准备好了，所以这句话现在就是真的。", "九点了。优素福想上楼就上楼。", "还是真的。优素福在自己的房间里。"],
  state: { wait: "还不知道", strain: "快要守不住了", broken: "没有做到", holds: "做到了" },
  point: "两个晚上，客人做的事一样。不一样的只有你说的那句话。",
  askTitle: "如果先问问客人呢？",
  askHelp: "你可以用链接给客人发一个礼貌的请求。点一个回答，看看孩子会听到什么。",
  request: requests.QUIET,
  answers: { yes: "可以", try: "我尽量", cant: "这次不行" }, card: "孩子的卡片",
  same: "不管客人怎么回答，孩子都可以回自己的房间。这一部分由你来保证。",
  why: "优素福是一个虚构的孩子。AI 开启时，只会给你写的话归类，从不写句子。我们的句子都是提前写好的。你可以选一句，改一改，或者用你自己的话。",
};
export const people: Texts["people"] = { parent: "我是", f: "妈妈", m: "爸爸", child: "我的孩子是", girl: "女孩", boy: "男孩" };
export const questions: Texts["questions"] = { yes: "是", no: "不是，或者不确定" };
export const missing: Texts["missing"] = { tab: "找不到页面", title: "这个页面不存在。", home: "回到首页" };

export const checker: Texts["checker"] = {
  title: "你想承诺什么？", label: "你会怎么说，就怎么写", go: "检查", busy: "正在检查", empty: "请先写一个承诺。",
  left: (n) => (n >= 0 ? `还可以写 ${n} 个字` : `多了 ${-n} 个字。请试试一两个承诺。`),
  sent: BEDROCK,
  try: "或者试试这些例子", again: "检查别的内容", result: "我们发现了什么",
  mode: { example: "这是保存好的例子，所以没有用到 AI。", ai: "AI 只给你的话归了类。这里的句子都不是它写的。", basic: BASIC },
  who: { other: "这件事由别人决定，所以只有那个人能保证。", nobody: "这件事谁也不能确定。", parent: "这件事由你决定，所以你可以保证。" },
  maybe: "这句话诚实地说出了不知道的事。但还缺一样孩子可以依靠的东西。",
  comfort: "你可以就这样说。", unchecked: "没有检查。我们看不出这句话说的是什么。",
  decides: "这件事由谁决定？", me: "我", someone: "别人", nobodyKnows: "谁也没法知道", notYours: "那最好不要承诺。",
  ask: "要给你一句话，我们需要知道这次什么是真的。有一个“是”就够了。", askOne: "要给你一句话，我们需要知道这次什么是真的。",
  none: "如果这些都不是真的，我们就没有适合这个承诺的句子。不说也没关系。", dropped: "我们拿掉了你的句子，因为它需要这件事是真的。",
  offer: "你可以说：", ownOffer: "你自己的话。没有检查。", edit: "改一改", editLabel: "你的说法", edited: "你改了这句话，所以它没有经过检查。", undo: "换回我们的说法",
  use: "用这句话", used: "已在卡片上", out: "拿掉",
  tray: "孩子的卡片", trayEmpty: "这里还没有内容。用上面的一句话，或者加上一件确定的事。", cards: "展示卡片", save: SAVE, fresh: "开始一张空卡片", saveHelp: `会放在“${MINE}”里。需要账号。`, kept: `这张卡片已经保存在“${MINE}”里了。`,
};
export const childCards: Texts["childCards"] = { changed: "这里变了", old: "我以前说的", now: "我现在说的", same: "还是一样", read: "听一听", stop: "停止", noVoice: "这个设备不能朗读。请一起读。", back: "上一张", next: "下一张", done: "看完了", close: "关闭卡片", of: "/", draft: "句子还是草稿。目前只给大人看。" };
export const addLine: Texts["addLine"] = {
  title: "加上这次确定的事", starters: "只点真实的内容。这些由你来保证，不靠别人。", write: "写一句你自己的话", where: "放在哪里？", line: "你的句子", note: "你自己的话不会经过检查。",
  add: "加上这句话", warn: "这听起来像是别人决定的事。请先把它当作承诺检查一下，或者换个说法。", anyway: "还是加上", cancel: "取消",
};
export const change: Texts["change"] = {
  title: "什么事情要变了？", label: "用你自己的话说说这个变化", go: "制作卡片", busy: "正在制作", empty: "请先说说这个变化。",
  left: (n) => (n >= 0 ? `还可以写 ${n} 个字` : `多了 ${-n} 个字。请一次只写一个变化。`),
  sent: BEDROCK,
  try: "或者试试这些例子", result: "关于这个变化的卡片", again: "修改我写的内容", fresh: "解释另一个变化", toCards: "回到卡片",
  mode: { example: "这是保存好的例子，所以没有用到 AI。", ai: "AI 只选了变化的种类。这里的句子都不是它写的。", basic: BASIC },
  kinds: "变化的种类", fix: "不对吗？改一下", unknown: "我们看不出这是哪一种变化。请选择合适的，或者在下面写你自己的句子。",
  ask: "有些卡片会承诺一些事，所以我们需要知道这次什么是真的。", waiting: (n) => `还在等一个“是”的卡片：${n}`,
  review: "请在孩子看之前，先把每张卡片读一遍。", own: "你自己的话。没有检查。",
  notOwn: "我们没有放上你自己的话，因为里面有计划决定不了的事。", toCheck: "当作承诺来检查",
  edit: "改一改", editLabel: "你的说法", edited: "你改了这句话，所以它没有经过检查。", undo: "换回我们的说法", out: "拿掉", back: "放回来",
  cards: "展示卡片", save: SAVE, saveHelp: `会放在“${MINE}”里。需要账号。`, kept: `这张卡片已经保存在“${MINE}”里了。`,
};
export const cards: Texts["cards"] = {
  title: MINE, wait: "正在检查登录", loading: "正在读取你的卡片", waiting: "将要保存这些句子：", dontSave: "不保存", unsaved: "这些句子还没有保存：", saveThese: "保存",
  down: "现在打不开保存的卡片。你还是可以检查承诺。", again: "再试一次",
  empty: `还没有卡片。先检查一个承诺，用一句话，然后点“${SAVE}”。`, check: "检查一个承诺",
  notes: { saved: "已保存。", changed: "已修改。", removed: "已删除。", out: "你已退出登录。", gone: "你的账号和里面的所有内容都已删除。" },
  seen: "已经给孩子看过。如果你修改它，孩子会看到哪里不一样。", notSeen: "还没有给孩子看过。", newer: "新版本。会从变化的地方开始。",
  still: "这次是真的吗？", blocked: "这里有一句话需要这件事是真的。请先修改卡片，再给孩子看。", first: "请先回答问题。",
  show: "展示卡片", change: "修改卡片", remove: "删除", sure: "要永久删除这张卡片吗？", sureYes: "删除", back: "保留",
  editHelp: "我们不检查你的修改，所以请你自己再读一遍。", editSeen: "孩子看过旧版本，所以这会是一个新版本。它会从变化的地方开始。",
  keepAsking: "展示之前继续问我：", drop: "拿掉", pending: "你的新句子还没有加上。请先加上或取消。", save: "保存修改", cancel: "取消", choice: `“${heads.choice}”下面至少要留一句话。`, needLine: "一张卡片至少要有一句话。",
  out: "退出登录", account: "删除我的账号", accountSure: "这会永久删除你的账号、所有卡片、所有客人链接和所有吃药记录。", accountYes: "全部删除", accountBack: "保留我的账号",
  problems: { card_stale: "这张卡片在另一个屏幕上修改过。这是最新的版本。", card_limit: "你有 40 张卡片，这是我们保存的上限。请先删除一张。", card_full: "这张卡片已经修改了 25 次，这是我们保存的上限。请做一张新的。", card_big: "这些句子太长，一张卡片放不下。请写短一点，或者用两张卡片。", other: FAILED },
};
export const asks: Texts["asks"] = {
  title: "问问客人", help: "发送一个礼貌的请求。客人只会看到这个请求，点一下就能回答。页面上没有任何关于孩子的内容。",
  which: "你想请客人做什么？", inLang: "链接的语言", make: "生成链接", copy: "复制链接", copied: "已复制", share: "分享", linkIs: "你的链接",
  once: "请现在复制。我们不保存链接，所以只显示一次。它在 3 天内有效。", failed: FAILED, limit: "你有 10 个打开的链接，这是上限。请先删除一个。",
  answers: { yes: "客人说可以。", try: "客人说会尽量。", cant: "客人这次不行。" }, waiting: "还没有回答。", old: "没有回答，链接也已经失效。", refresh: "看看有没有回答",
  line: "为卡片做一句话", remove: "删除", back: "关闭", need: "这次什么是真的？", hear: "孩子会听到：", to: "放到", fresh: "一张新卡片", add: "加到卡片上",
  same: "不管客人怎么回答，孩子可以依靠的那一部分由你来保证。",
};
export const signIn: Texts["signIn"] = {
  in: "登录", up: "创建账号", forgot: "忘记密码了？", email: "电子邮箱", password: "密码", newPassword: "新密码",
  hint: `至少 ${PASSWORD_MIN} 个字符。`, toUp: "第一次来？创建账号", toIn: "已经有账号？登录", busy: "请稍等",
  send: "给我发链接", sent: "如果这个邮箱有账号，设置新密码的链接已经在路上了。也请看看垃圾邮件。",
  set: "保存新密码", isSet: "新密码已保存。现在请用它登录。",
  keep: "我们会保存你的邮箱、你保存的卡片句子、客人的回答，以及你记录的吃药时间。请不要写名字。你随时可以删除所有内容。",
  errors: {
    noEmail: "请写上你的邮箱。", noPassword: "请写上你的密码。",
    INVALID_EMAIL_OR_PASSWORD: "邮箱或密码不对。请再试一次，或者申请新密码。",
    USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "这个邮箱已经有账号了。请直接登录。",
    INVALID_EMAIL: "这看起来不像邮箱地址。请检查后再试一次。",
    PASSWORD_TOO_SHORT: `密码至少要有 ${PASSWORD_MIN} 个字符。`,
    INVALID_TOKEN: "这个链接太旧或者已经用过。请申请一个新的。",
    busy: "尝试次数太多。请等一分钟再试。", other: FAILED,
  },
};
export const medicine: Texts["medicine"] = {
  title: "吃药时间", lede: "每次都先在这里记录，再给药。如果已经有人记录过，你会在这里看到。",
  limits: "这只是一份记录。它不会提醒你，也从不告诉你该给多少、该不该给。这些请问医生或药师。他们还没有人审阅过这个页面。",
  wait: "正在检查登录", loading: "正在读取吃药时间", down: "现在打不开吃药时间，所以我们没法告诉你记录了什么。", again: "再试一次",
  example: "例子", samples: ["早上的糖浆", "晚上的糖浆"],
  today: "今天", yesterday: (n) => (n ? `昨天：${n} 次没有记录` : "昨天：全部已记录"), earlier: "本周早些时候，只显示记录过的",
  checked: (at) => `上次检查时间：${at}。`, old: (at) => `这是 ${at} 时的记录。给药之前请再检查一次。`, failed: (at) => `没能再次检查。这是 ${at} 时的记录。`, refresh: "再检查一次",
  given: (who, at) => `已记录：${who}，${at}`, missing: "没有记录", coming: "还没有记录", moved: "这个时间后来改过。",
  notSure: "“没有记录”不等于没有给药。如果不确定，请问问当时在场的人。",
  record: "记录这一次", who: "谁来给药？", givers: { mother: "妈妈", father: "爸爸", other: "别人" }, when: "几点？", save: "记录", cancel: "取消",
  remove: "去掉这条记录", sure: "要去掉这条记录吗？这一次会显示为没有记录。", sureYes: "去掉", back: "保留", undo: "如果最后没有吃药，请去掉这条记录。",
  mine: "你的药", none: "还没有药。加上第一种，它的时间每天都会显示在这里。", add: "添加一种药", name: "在家里你们怎么叫它？", nameHelp: "家里人都知道的名字，比如“晚上的糖浆”。不一定要用真正的药名。",
  times: "每天几点？", time: (n) => `时间 ${n}`, addTime: "再加一个时间", dropTime: "拿掉", keep: "保存这种药", change: "修改", drop: "删除", dropSure: "要删除这种药和它的所有记录吗？", dropYes: "删除",
  notes: { recorded: "已记录。", removed: "记录已去掉。", saved: "已保存。", dropped: "已删除。" },
  problems: {
    dose_recorded: "停一下。这一次已经有人记录了，所以你的没有保存。", dose_changed: "没有去掉任何内容。这条记录在另一部手机上改过，请再看一次。", noWho: "请选择谁给药。", future: "这个时间还没到。", noName: "请起个名字。", noTime: "请至少选一个时间。",
    medicine_limit: "你有 20 种药，这是我们保存的上限。请先删除一种。", medicine_missing: "这种药在另一部手机上删除了。", medicine_name_taken: "你已经有一种药叫这个名字。如果这是另一种，请换个名字。",
    dose_slot: "这种药的时间在另一部手机上改过。这是新的列表。", dose_time: "这个时间不能记录。这部手机的时钟可能不准。", dose_limit: "这种药在这一天已经有 12 条记录，这是我们保存的上限。",
    unknown: "我们不知道有没有保存成功。给药之前请再检查一次。", other: "没有保存。请检查网络，然后再试一次。",
  },
  busy: "请稍等", account: "要退出登录或删除账号，请前往", cards: MINE,
};
export const guest: Texts["guest"] = {
  title: "来做客之前的一个小请求", wait: "正在打开请求", any: "怎么回答都可以。",
  answers: evenings.answers, thanks: "谢谢。你的回答：", sent: "你可以关闭这个页面了。",
  gone: "这个链接已经失效。请向发给你的人要一个新的。", failed: FAILED, again: "再试一次",
  keep: "我们只保存你的回答。发送这个链接的人会看到它。",
};
export const evidence: Texts["evidence"] = {
  title: "我们测试了什么，漏掉了什么",
  intro: "现在网站用的是简单检查，只查找一些特定的词，因为 AI 还用不了。这个页面上的结果只针对阿拉伯语和英语。中文的检查认识的词少得多，我们也还没有测量它做得怎么样。",
  blind: "新句子：100 句", blindHelp: "由一个没有看过我们规则的 AI 编写和标注，50 句阿拉伯语，50 句英语。我们用网站现在的规则测了一次，并保留了结果。",
  then: "更早的一组 100 句，用同样的方法做成，50 个承诺里漏掉了 1 个：“Grandma won't try to kiss you this time”。我们在这次测试之前改好了。这个检查很谨慎，但常常只能说不知道。",
  first: "最早的句子：40 句", firstHelp: "由我们自己写。", kind: "这个结果偏高。", kindWhy: "写规则的一方早就看过这些句子。",
  unsafe: "承诺太多的", safe: "本来就没问题的", total: (n) => `${n} 句`,
  good: { unsafe: "给出了诚实的句子", safe: "保留原话，有时加上一句" }, unchecked: "说“没有检查”", bad: { unsafe: "漏过去了", safe: "还是给出了别的句子" },
  lists: "看看哪些出了错", missed: "它漏过去的承诺", alarms: "没问题却还是被改的句子", unknown: "它没法检查的句子", none: "这次测试里没有。",
  attack: "试着骗过它", attackHelp: "另一个 AI 写了 168 句话来骗第一个版本。有 31 个承诺骗过了它，比如 “I'm sure the guests will leave at nine”。每一种成功的办法现在都变成了一个测试，每次更新之前都会运行。",
  change: (n) => `变化的种类：${n} 句`, changeHelp: "在“解释一个变化”页面，也用这样的简单检查来选择变化的种类。我们用写规则时没有用过的句子来测试，也没有因为这些句子改动任何规则。",
  notBlind: "这不是盲测。", notBlindWhy: "句子和规则是同一个 AI 写的。",
  kinds: "结果怎么样", picks: ["所有种类都对", "什么都没找到，所以会问家长", "漏了一个，或者选错了一个"], nothing: "什么都没找到的句子", wrongKind: "判断错的句子",
  todo: "还没有测试的",
  todos: ["AI 在 Amazon Bedrock 上的归类，以及它选择的变化种类。在那里测试之前，我们不显示任何分数。", "一个可以问家长一个问题的普通 AI 提示词。如果它做得和这个应用一样好，我们会在这里说明。", "第二个人的标注。到目前为止，标注来自我们自己和一个 AI。", "请自闭症专业人士看看这些句子。还没有孩子或家庭用过这个应用。", "请医生或药师看看吃药时间。", "阿拉伯语和英语以外的九种语言，请从小说这些语言的人来看看。"],
};
