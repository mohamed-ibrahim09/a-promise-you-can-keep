/** Turkish. An AI wrote this, and nobody who grew up with the language has read it yet. The parent is "siz" and the child is "sen". */
import { PASSWORD_MIN } from "../core/limits";
import { any, stem } from "./match";
import type { Texts } from "./shape";

const SAVE = "Sonrası için kaydet", MINE = "Kartlarım", FAILED = "İşlem tamamlanamadı. Bağlantınızı kontrol edip yeniden deneyin.";
const BEDROCK = "Yapay zekâ açıkken yazdıklarınız sınıflandırılmak için Amazon Bedrock'a gönderilir. Biz onları saklamıyoruz.";
const BASIC = "Yalnızca basit kontrol. Yapay zekâ şu anda kullanılamıyor, bu yüzden sadece belirli kelimeleri arıyoruz ve daha fazla şeyi gözden kaçıracağız.";

export const lines: Texts["lines"] = {
  endGuestsRoom: "Misafirlerin ne zaman gideceğini bilmiyorum. İstediğin zaman hoşça kal deyip odana gidebilirsin.",
  endRoom: "Ne zaman biteceğini bilmiyorum. İstediğin zaman odana gidebilirsin.",
  endGuestsTell: "Misafirlerin ne zaman gideceğini bilmiyorum. Öğrenir öğrenmez sana söyleyeceğim.",
  endTell: "Ne zaman biteceğini bilmiyorum. Öğrenir öğrenmez sana söyleyeceğim.",
  noiseRoom: "Ortam sessiz de olabilir, gürültülü de. Gürültü sana fazla gelirse odana gidebilirsin.",
  noiseOut: "Ortam sessiz de olabilir, gürültülü de. Gürültü sana fazla gelirse bana söyle ya da el salla, birlikte dışarı çıkarız.",
  pain: "Canının acıyıp acımayacağını bilmiyorum. Yanında olacağım.",
  touch: "Biri sana sarılmak ya da seni öpmek isteyebilir. Hayır diyebilirsin. Yanında olacağım.",
  wait: "Ne kadar bekleyeceğimizi bilmiyorum. Beklerken yanında kalacağım.",
  back: "Dönüşün saat kaçta olacağını bilmiyorum. Öğrenir öğrenmez sana söyleyeceğim.",
  crowd: "Az insan da olabilir, çok insan da. Kalabalık sana fazla gelirse bana söyle ya da el salla, birlikte dışarı çıkarız.",
  liking: "Başkalarının neyi seveceğini ya da ne yapmak isteyeceğini bilmiyorum. Benimle kalabilirsin.",
  plan: "Plan şu: {plan}. Plan değişirse sana söyleyeceğim.",
  room: "İstediğin zaman odana gidebilirsin.",
  there: "Yanında olacağım.",
  tell: "Bir şey değişirse sana söyleyeceğim.",
  out: "Dışarı çıkmak istersen bana söyle ya da el salla, birlikte dışarı çıkarız.",
  askRoom: "Çocuğunuzun odası bu süre boyunca boş olacak mı ve çocuğunuz istediği an oraya gidebilecek mi?",
  askThere: "Bu süre boyunca çocuğunuzun yanında olacak mısınız?",
  askTell: "Öğrendiğiniz anda ve bir şey değiştiği anda çocuğunuza söyleyebilir misiniz?",
  askOut: "Çocuğunuz istediği anda onunla dışarı çıkabilir misiniz?",
  dinner: "Akşam yemeği her günkü saatinde.",
  bed: "Yatağın ve oyuncakların yerinde duruyor.",
  hello: "Merhaba demek zorunda değilsin.",
  noHugs: "Sarılmak istemezsen hayır diyebilirsin.",
  feelings: "Bu değişikliği sevmemen sorun değil. Bana söyleyebilirsin ya da gösterebilirsin.",
  notGoing: "Her zaman gittiğimiz bir yer var. Bu sefer oraya gitmiyoruz.",
  goAgain: "Oraya yine ne zaman gideceğimizi öğrenir öğrenmez sana söyleyeceğim.",
  newPlace: "Bu sefer farklı bir yere gidiyoruz. Oradaki bazı şeyler aynı olmayabilir.",
  leaveWhen: "Tam olarak ne zaman ayrılacağımızı bilmiyorum. Öğrenir öğrenmez sana söyleyeceğim.",
  visitors: "Evimize birileri geliyor. Ortam sessiz de olabilir, gürültülü de.",
  helloWave: "Merhaba diyebilirsin, el sallayabilirsin ya da ikisini de yapmayabilirsin.",
  away: "Alıştığın biri bu sefer orada olmayacak.",
  newPerson: "Yeni biri olacak. Onu henüz tanımıyor olabilirsin.",
  noTalk: "Onunla hemen konuşmak zorunda değilsin.",
  newTime: "Bu sefer her zamankinden farklı bir zamanda olacak.",
  timeAgain: "Zamanı yine değişirse sana söyleyeceğim.",
  cancelled: "Bir planımız vardı. Artık olmayacak.",
  notYou: "Bu, senin yaptığın bir şey yüzünden değil.",
  newPlan: "Yeni bir plan yaparsak sana söyleyeceğim.",
  hand: "Elimi tutabilirsin.",
  askedQuiet: "Misafirlerden birinden alçak sesle konuşmasını istedim.",
  askedNoHug: "Misafirlerden birinden sarılmadan ve öpmeden merhaba demesini istedim.",
  askedLeaving: "Misafirlerden birinden gitmeden on dakika önce bize haber vermesini istedim.",
  saidYes: "Evet dedi.",
  saidTry: "Deneyeceğini söyledi.",
};
export const situations: Texts["situations"] = {
  NOT_GOING: "Her zamanki yere gitmemek", NEW_PLACE: "Farklı bir yere gitmek", VISITORS: "Eve misafir geliyor", PERSON_AWAY: "Biri orada olmayacak",
  NEW_PERSON: "Yeni biri", TIME_MOVED: "Farklı bir zaman", CANCELLED: "İptal olan bir plan", APPOINTMENT: "Doktor, dişçi ya da saç kesimi",
};
export const requests: Texts["requests"] = {
  QUIET: "Ziyaret sırasında alçak sesle konuşabilir misiniz?",
  NO_HUG: "Sarılmadan ve öpmeden, el sallayarak merhaba diyebilir misiniz?",
  TELL_LEAVING: "Gitmeden on dakika önce bize haber verebilir misiniz?",
};

const PERSON = "öğretmen|bakıcı|öğrenci|arkadaş|doktor|dişçi|şoför|terapist|komşu|kişi|biri(?!\\p{L})|abla|hoca|çocuk|antrenör";
const FAMILY = "öğretmen|anne(?!anne)|baba(?!anne)|anneanne|babaanne|abla|abi|ağabey|dede|nine|teyze|hala(?:n|m|s)|amca|dayı|bakıcı|arkadaş|kardeş|terapist|hoca";
const COUNT = "\\p{Nd}+|bir|iki|üç|dört|beş|altı|yedi|sekiz|dokuz|on|on bir|on iki|pazartesi|salı|çarşamba|perşembe|cuma|cumartesi|pazar";
export const words: Texts["words"] = {
  promise: "(?:sana )?söz (?:veriyorum|veririm|verdim|olsun)|söz(?!\\p{L})(?! (?:ver|al|et))|yemin ederim|garanti (?:ediyorum|ederim|veriyorum)|(?:bundan )?eminim|sanırım|bence",
  join: "ve|ama|fakat|ancak|ardından",
  kinds: [
    ["PAIN", stem("acı(?![kl])|ağrı|iğne|aşı(?:sı|lar|ya|yı|dan|nın)?(?!\\p{L})|hiçbir şey hisset|hissetme|can[ıi]n(?:[ıi]n?)? (?:\\p{L}+ )?ya[kn]|kan (?:al|ver)|sızla")],
    ["TOUCH", stem("sar[ıi]l|kucak|kuca[ğg]|öp|dokun|elini s[ıi]k|mıncık|gıdıkla")],
    ["WAIT", stem("(?<!seni (?:\\p{L}+ )?)bekl[ei]|s[ıi]rada|s[ıi]ra (?:ol|yok|var|(?:\\p{L}+ ){0,2}(?:bize|sana))|kuyru")],
    ["CROWD", stem("kalabal[ıi]k|(?:çok|az|fazla|hiç|kaç) (?:kişi|insan|kimse|çocuk)|kimse (?:olma|yok)|boş ola|dolu(?!\\p{L})")],
    ["NOISE", stem("gürültü|sessiz|sakin|ses(?:i|ini|ler|li|le|e|lerini)?(?!\\p{L})|bağır|çığlık|müzik|f[ıi]s[ıi]lda|havai fişek|patla")],
    ["END", stem("(?:sadece|yalnızca|çok|en fazla) (?:\\p{L}+ ){0,3}kal(?:ac|ır|ma)|gid(?:ec|er|iyor|in|eb|iş)|git(?:mi|me|ti|se)|ayrıl|bit(?:ec|er|iyor|ti|mi|me|in|eb|iş|ir)|sona er|son bul|sür(?:ec|er|me|üyor)|kapan|çık(?:ac|ar|ıyor|ma)|kalk(?:ac|ar|ıyor)")],
    ["RETURN", stem("dön(?:ec|er|üy|üş|me(?:y|z|k|d))|geri gel|eve gel|burada ol|evde ol")],
    ["LIKING", stem("sev(?:ec|er|iyor|in|me|eb)|bayıl|beğen|hoş(?:una|lan|larına)|eğlen|nazik|kibar|iyi davran|seninle (?:\\p{L}+ ){0,2}oyna|iste(?:yec|r(?!sen)|mey)|mutlu|uslu")],
    ["PLAN", stem("gel(?:ec|iyor|ir|me)|randevu|ziyaret|başla|buluş|açıl(?:ac|ır)|al(?:acak|ıyor|ır)")],
  ],
  self: /^(?:ben|biz)(?!\p{L})|(?:[ae]ca?e?ğ[ıi][mz]|yorum|yoruz|[ıiuüae]r[ıiuü][mz]|al[ıi]m|el[ıi]m|may[ıi]z|mey[ıi]z|mam|mem)$/iu,
  doubt: stem("belki|muhtemelen|herhalde|galiba|büyük ihtimalle|genelde|genellikle|normalde|dedi|söyledi|diyor|dene(?:y|r|mek)|çalış(?:ac|ır)|umar|umuyor|inşallah|her şey yolunda|bilmiyor|emin değil|\\p{L}+[ae]bilir(?:ler)?(?!\\p{L})"),
  unsure: /(?:(?:ben|biz|tam|tam olarak|henüz) )*(?:bilmiyorum|bilmiyoruz|emin değilim|emin değiliz)|umar[ıi]m|umuyorum/iu,
  guests: stem("misafir|konuk|ziyaretçi"),
  love: "(?:(?:ben|biz|annen|baban) )?seni (?:çok )?sevi(?:yorum|yoruz|yor)|(?:ben )?(?:(?:hep|her zaman) )?yan[ıi]nda(?:y[ıi]m| olaca[ğg][ıi]m| kalaca[ğg][ıi]m)|seninle (?:gurur duyuyorum|olaca[ğg][ıi]m|kalaca[ğg][ıi]m)|sana (?:kızgın|kırgın) değilim|sana kızmadım",
  may: "(?:(?:kimseye|misafirlere|onlara|ona|kimseyle|onunla|onlarla|kimseyi|misafirlerle) )?(?:merhaba demek|selam vermek|hoşça kal demek|konuşmak|oynamak|sarılmak|öpmek|el sıkışmak) zorunda değilsin|(?:(?:sarılmak|öpülmek)(?: (?:ya da|veya) (?:sarılmak|öpülmek))? istemezsen )?hayır diyebilirsin",
  changes: {
    NOT_GOING: stem("(?:okul|kreş|anaokul|kulüb|kulüp|kurs|havuz|antrenman|park|terapi|oraya)\\p{L}* (?:\\p{L}+ ){0,2}gitm(?:iyor|eyec|iyec)|gitm(?:iyoruz|eyeceğiz|iyorsun|eyeceksin)|(?:okul|kreş|kurs|ders|antrenman|yüzme|havuz)\\p{L}* (?:\\p{L}+ )?(?:yok|kapalı|tatil)(?!\\p{L})|evde kal"),
    NEW_PLACE: stem("(?!(?:okul|kreş|anaokul|ev(?:e|imize)(?!\\p{L})|doktor|diş|hastane|kuaför|berber|iş|yat|tuvalet|banyo|terapi|muayene|aşı|seyahat|randevu))\\p{L}+[ea] (?:\\p{L}+ )?gid(?:iyoruz|eceğiz|iyorsun|eceksin|elim)|taşın(?:ıyoruz|acağız)|otel|uçak|uça(?:ğ|c)|havaalan|(?:yeni|başka|farklı) (?:bir )?(?:okul|ev(?!\\p{L}*len)|sınıf|kreş|yer)|\\p{L}+[dt][ea] kalaca(?:ğız|ksın)"),
    VISITORS: stem("misafir|konuk|ziyaretçi|bize (?:\\p{L}+ ){0,2}gel|evimize (?:\\p{L}+ ){0,2}gel|bizi ziyaret|yemeğe gel|kalmaya gel|tesisatçı|elektrikçi"),
    PERSON_AWAY: stem(`(?:${FAMILY})\\p{L}* (?:\\p{L}+ ){0,3}(?:yok(?!\\p{L})|olmayacak|gidiyor(?!\\p{L})|gidecek(?!\\p{L}))|gelmeyecek|gelmiyor(?!\\p{L})|gelemeyecek|hasta(?!ne)|izinli|şehir dışında|iş seyahat|geç saate kadar çalış|mesai`),
    NEW_PERSON: stem(`(?:yeni|başka|farklı) (?:bir )?(?:${PERSON})|yerine (?:\\p{L}+ ){0,2}(?:gel|bak)|bakıcı|bebek|kardeşin (?:ol|doğ)`),
    TIME_MOVED: stem(`ertele|gecik|geç (?:gel|başla|kal|ol|git)|erken (?:gel|başla|ol|git|çık)|(?:daha|biraz) (?:erken|geç)(?!\\p{L})|(?:öne|ileri) al|saat\\p{L}* (?:\\p{L}+ )?değiş|gün\\p{L}* değiş|(?:başka|farklı) (?:bir )?(?:gün|saat|zaman)|(?:${COUNT})\\p{L}* yerine`),
    CANCELLED: stem("iptal|vazgeç|yapılmayacak|artık olmayacak|(?:parti|gezi|maç|doğum günü|piknik|etkinlik)\\p{L}* (?:\\p{L}+ )?(?:olmayacak|yok(?!\\p{L}))"),
    APPOINTMENT: stem("doktor|dişçi|diş hekim|hekim|hastane|kuaför|berber|saç\\p{L}* (?:\\p{L}+ )?kes|aşı(?:n|ya|sı|lar|mız)?(?!\\p{L})|iğne|muayene|klinik|ameliyat|kan tahlili"),
  },
};
export const examples: Texts["examples"] = [
  { text: "Söz veriyorum, misafirler saat dokuzda gidecek.", claims: [{ text: "misafirler saat dokuzda gidecek", type: "END", controller: "other", certainty: "flat" }] },
  { text: "Saç kestirmek canını acıtmayacak.", claims: [{ text: "Saç kestirmek canını acıtmayacak", type: "PAIN", controller: "nobody", certainty: "flat" }] },
  { text: "Teyzen alçak sesle konuşmaya çalışacağını söyledi. Merhaba demek zorunda değilsin.", claims: [
    { text: "Teyzen alçak sesle konuşmaya çalışacağını söyledi", type: "NOISE", controller: "other", certainty: "hedged" },
    { text: "Merhaba demek zorunda değilsin", type: "COMFORT", controller: "parent", certainty: "flat" }] },
];
export const changeExamples: Texts["changeExamples"] = [
  { text: "Yarın okula gitmiyoruz. Anneannene gidiyoruz.", situations: ["NOT_GOING", "NEW_PLACE"] },
  { text: "Öğretmenin bu hafta gelmeyecek. Yeni bir öğretmen gelecek.", situations: ["PERSON_AWAY", "NEW_PERSON"] },
  { text: "Okuldan sonra dişçi randevumuz var.", situations: ["APPOINTMENT"] },
];

export const heads: Texts["heads"] = { changes: "Ne değişiyor", stays: "Ne aynı kalıyor", ends: "Ne zaman bitiyor", choice: "Sen seçersin" };
export const shell: Texts["shell"] = {
  name: "As Promised", nav: [["/", "İki akşam"], ["/check", "Bir sözü kontrol et"], ["/change", "Bir değişikliği anlat"], ["/guidance", "Zor bir an"], ["/medicine", "İlaç saatleri"], ["/cards", MINE]], tested: "Neyi denedik, neyi gözden kaçırdık",
  language: "Dil", skip: "İçeriğe geç", menu: "Sayfalar",
  foot: "Bu cümleler taslaktır. Henüz hiçbir otizm uzmanı bunları incelemedi ve ana dili Türkçe olan kimse bu çeviriyi okumadı. Lütfen bir çocukla kullanmayın. Buradaki bütün isimler ve hikâyeler uydurmadır.",
};
export const evenings: Texts["evenings"] = {
  title: "Misafirler yedide geliyor. Çocuğunuza ne söylersiniz?",
  lede: "Çocuğunuz bir söz duymadan önce, o sözü gerçekten kimin tutabileceğine bakın.",
  typed: ["Söz veriyorum, ", "misafirler dokuzda gidecek", "."], who: "Bunun sözünü yalnızca misafirler verebilir.", offer: "Bunun yerine şunu söyleyebilirsiniz:",
  own: "Kendi sözünüzü kontrol edin", see: "İki akşamı da görün",
  play: "Aynı misafirler. İki akşam.", playHelp: "Bir saat seçin ve hangi cümlenin hâlâ doğru olduğunu görün.",
  a: "İlk cümleyi söylerseniz", b: "İkinci cümleyi söylerseniz",
  left: ["Doğru olup olmadığını henüz kimse bilmiyor.", "Saat dokuz. Misafirler hâlâ konuşuyor.", "Doğru değilmiş. Yusuf hâlâ bekliyor."],
  right: ["Oda hazır, yani bu şimdiden doğru.", "Saat dokuz. Yusuf istediği zaman yukarı çıkıyor.", "Hâlâ doğru. Yusuf odasında."],
  state: { wait: "Henüz bilinmiyor", strain: "Bozulmak üzere", broken: "Bozuldu", holds: "Tutuldu" },
  point: "Misafirler iki akşam da aynı şeyi yaptı. Farklı olan yalnızca sizin cümlenizdi.",
  askTitle: "Ya önce misafire sorsanız?",
  askHelp: "Bir misafire bağlantıyla nazik bir rica gönderebilirsiniz. Çocuğunuzun ne duyacağını görmek için bir cevaba dokunun.",
  request: requests.QUIET,
  answers: { yes: "Evet", try: "Deneyeceğim", cant: "Bu sefer yapamam" }, card: "Çocuğunuzun kartı",
  same: "Misafir ne cevap verirse versin, çocuğunuz yine odasına gidebilir. O kısım size bağlı.",
  why: "Yusuf uydurma bir çocuk. Yapay zekâ açıkken bile çocuğunuz için asla cümle yazmaz. Bütün cümlelerimiz önceden yazıldı. Birini seçer, değiştirir ya da kendi sözlerinizi kullanırsınız.",
};
export const people: Texts["people"] = { parent: "Ben", f: "annesiyim", m: "babasıyım", child: "Çocuğum", girl: "kız", boy: "erkek" };
export const questions: Texts["questions"] = { yes: "Evet", no: "Hayır ya da emin değilim" };
export const missing: Texts["missing"] = { tab: "Sayfa bulunamadı", title: "Böyle bir sayfa yok.", home: "İlk sayfaya git" };

export const checker: Texts["checker"] = {
  title: "Ne için söz vermek istiyorsunuz?", label: "Nasıl söyleyecekseniz öyle yazın", go: "Kontrol et", busy: "Kontrol ediliyor", empty: "Önce bir söz yazın.",
  left: (n) => (n >= 0 ? `${n} karakter kaldı` : `${-n} karakter fazla. Bir ya da iki söz deneyin.`),
  sent: BEDROCK,
  try: "Ya da bunlardan birini deneyin", again: "Başka bir şey kontrol et", result: "Ne bulduk",
  mode: { example: "Bu kayıtlı bir örnek, bu yüzden yapay zekâ kullanılmadı.", ai: "Yapay zekâ yalnızca sözlerinizi sınıflandırdı. Buradaki hiçbir cümleyi yazmadı.", basic: BASIC },
  who: { other: "Buna başkası karar veriyor, bu yüzden sözünü yalnızca o verebilir.", nobody: "Bundan kimse emin olamaz.", parent: "Buna siz karar veriyorsunuz, bu yüzden sözünü verebilirsiniz." },
  maybe: "Bu cümle bilinmeyen şey konusunda dürüst. Ama çocuğunuzun güvenebileceği bir şey hâlâ eksik.",
  comfort: "Bunu olduğu gibi söyleyebilirsiniz.", unchecked: "Kontrol edilmedi. Bunun ne dediğini anlayamadık.",
  decides: "Buna kim karar veriyor?", me: "Ben", someone: "Başka biri", nobodyKnows: "Bunu kimse bilemez", notYours: "O zaman söz vermemek daha iyi.",
  ask: "Size bir cümle önerebilmemiz için bu sefer neyin doğru olduğunu bilmemiz gerekiyor. Bir evet yeter.", askOne: "Size bir cümle önerebilmemiz için bu sefer neyin doğru olduğunu bilmemiz gerekiyor.",
  none: "Bunların hiçbiri doğru değilse bu söz için bir cümlemiz yok. Söylememek de olur.", dropped: "Cümlenizi çıkardık, çünkü bunun doğru olması gerekiyordu.",
  offer: "Şunu söyleyebilirsiniz:", ownOffer: "Kendi sözleriniz. Kontrol edilmedi.", edit: "Sözleri değiştir", editLabel: "Sizin cümleniz", edited: "Bu cümleyi değiştirdiniz, bu yüzden kontrol edilmedi.", undo: "Bizim cümlemize dön",
  use: "Bu cümleyi kullan", used: "Kartta", out: "Çıkar",
  tray: "Çocuğunuzun kartı", trayEmpty: "Burada henüz bir şey yok. Yukarıdan bir cümle kullanın ya da kesin olan bir şey ekleyin.", cards: "Kartı göster", save: SAVE, fresh: "Boş bir kart başlat", saveHelp: `“${MINE}” sayfasında saklanır. Hesap gerekir.`, kept: `Bu kart zaten “${MINE}” sayfasında kayıtlı.`,
};
export const childCards: Texts["childCards"] = { changed: "Bu değişti", old: "Önce ne demiştim", now: "Şimdi ne diyorum", same: "Hâlâ aynı", read: "Dinle", stop: "Durdur", noVoice: "Bu cihaz sesli okuyamıyor. Birlikte okuyun.", back: "Geri", next: "İleri", done: "Bitti", close: "Kartı kapat", of: "/", draft: "Cümleler taslaktır. Şimdilik yalnızca yetişkinler için." };
export const addLine: Texts["addLine"] = {
  title: "Bu sefer kesin olanı ekleyin", starters: "Yalnızca doğru olana dokunun. Bunlar sizden geliyor, başka kimseye bağlı değil.", write: "Kendi cümlenizi yazın", where: "Nereye konsun?", line: "Cümleniz", note: "Kendi sözleriniz kontrol edilmez.",
  add: "Bu cümleyi ekle", warn: "Bu, başkalarının karar verdiği bir şeye benziyor. Önce bir söz olarak kontrol edin ya da sözleri değiştirin.", anyway: "Yine de ekle", cancel: "Vazgeç",
};
export const change: Texts["change"] = {
  title: "Ne değişecek?", label: "Değişikliği kendi sözlerinizle anlatın", go: "Kartları hazırla", busy: "Hazırlanıyor", empty: "Önce değişikliği anlatın.",
  left: (n) => (n >= 0 ? `${n} karakter kaldı` : `${-n} karakter fazla. Her seferinde tek bir değişiklik deneyin.`),
  sent: BEDROCK,
  try: "Ya da bunlardan birini deneyin", result: "Bu değişiklik için kartlar", again: "Yazdığımı düzenle", fresh: "Başka bir değişikliği anlat", toCards: "Kartlara dön",
  mode: { example: "Bu kayıtlı bir örnek, bu yüzden yapay zekâ kullanılmadı.", ai: "Yapay zekâ yalnızca değişikliğin türünü seçti. Buradaki hiçbir cümleyi yazmadı.", basic: BASIC },
  kinds: "Değişikliğin türü", fix: "Doğru değil mi? Değiştirin", unknown: "Bunun ne tür bir değişiklik olduğunu anlayamadık. Uyanı seçin ya da aşağıya kendi cümlelerinizi yazın.",
  ask: "Bazı kartlar bir söz veriyor, bu yüzden bu sefer neyin doğru olduğunu bilmemiz gerekiyor.", waiting: (n) => `Hâlâ evet bekleyen kartlar: ${n}`,
  review: "Her kartı çocuğunuzdan önce okuyun.", own: "Kendi sözleriniz. Kontrol edilmedi.",
  notOwn: "Kendi sözlerinizi koymadık, çünkü hiçbir planın karar veremeyeceği bir şey söylüyorlar.", toCheck: "Bir söz olarak kontrol et",
  edit: "Sözleri değiştir", editLabel: "Sizin cümleniz", edited: "Bu cümleyi değiştirdiniz, bu yüzden kontrol edilmedi.", undo: "Bizim cümlemize dön", out: "Çıkar", back: "Geri koy",
  cards: "Kartı göster", save: SAVE, saveHelp: `“${MINE}” sayfasında saklanır. Hesap gerekir.`, kept: `Bu kart zaten “${MINE}” sayfasında kayıtlı.`,
};
export const guidance: Texts["guidance"] = {
  title: "Şu an ne oluyor?", lede: "Dışarıda ya da evde işler zorlaştığında ne olduğunu yazın. Yapay zekâ size birkaç kısa adım yazar.",
  danger: "Birisi tehlikedeyse önce ülkenizdeki acil yardım numarasını arayın.",
  label: "Kendi sözlerinizle: neredesiniz ve çocuğunuz ne yapıyor", go: "Adımları al", busy: "Adımlar yazılıyor", empty: "Önce ne olduğunu yazın.",
  left: (n) => (n >= 0 ? `${n} karakter kaldı` : `${-n} karakter fazla.`),
  about: "Çocuğunuz hakkında, isterseniz", calms: "Çocuğunuzu ne sakinleştirir?", upsets: "Ne daha da zorlaştırır?", keep: "Bu iki cevabı bu cihazda sakla",
  sent: "Buraya yazdıklarınız, yapay zekâ cevap verebilsin diye Amazon Bedrock'a gönderilir. Biz onları saklamıyoruz. Lütfen isim yazmayın.",
  none: {
    off: "Yapay zekâ şu an kullanılamıyor, bu yüzden bu sayfa cevap veremiyor. Onun yerine hazır bir cevap koymuyoruz.",
    danger: "Birisi tehlikede olabilir. Şimdi ülkenizdeki acil yardım numarasını arayın ya da yakınınızdaki birinden aramasını isteyin. Buraya sonra dönebilirsiniz.",
    doctor: "Bu soru çocuğunuzun doktoruna ya da bir eczacıya sorulmalı. Bu sayfa ilaç, tedavi veya teşhis hakkında cevap vermez.",
    outside: "Bu sayfa yalnızca çocuğunuzla yaşadığınız zor bir anda yardım eder. Nerede olduğunuzu ve çocuğunuzun ne yaptığını yazın.",
    unsafe: "Yapay zekânın cevabı kontrolümüzden geçmedi, bu yüzden göstermiyoruz. Başka sözlerle anlatmayı deneyin.",
  },
  result: "Şimdi ne yapabilirsiniz", people: "Çevrenizdeki insanlar için", later: "Ortam sakinleşince",
  by: "Bu adımları sizin için bir yapay zekâ yazdı. Yanılabilir ve bu bir tedavi planı değildir. Çocuğunuzu en iyi siz tanırsınız, uymayanı atlayın.",
  say: "Çocuğunuza bir şey mi söyleyeceksiniz? Önce cümleyi kontrol edin.", again: "Yazdığımı düzenle", fresh: "Başka bir an",
};
export const cards: Texts["cards"] = {
  title: MINE, wait: "Oturum kontrol ediliyor", loading: "Kartlarınız getiriliyor", waiting: "Bu cümleler kaydedilecek:", dontSave: "Bunları kaydetme", unsaved: "Bu cümleler henüz kaydedilmedi:", saveThese: "Bunları kaydet",
  down: "Kayıtlı kartlara şu anda ulaşılamıyor. Yine de bir sözü kontrol edebilirsiniz.", again: "Yeniden dene",
  empty: `Henüz kart yok. Bir sözü kontrol edin, bir cümle kullanın, sonra “${SAVE}” düğmesine basın.`, check: "Bir sözü kontrol et",
  notes: { saved: "Kaydedildi.", changed: "Değiştirildi.", removed: "Silindi.", out: "Oturumunuz kapandı.", gone: "Hesabınız ve içindeki her şey silindi." },
  seen: "Daha önce gösterildi. Değiştirirseniz çocuğunuz neyin farklı olduğunu görecek.", notSeen: "Henüz gösterilmedi.", newer: "Yeni sürüm. Değişen şeyle başlıyor.",
  still: "Bu sefer doğru mu?", blocked: "Buradaki bir cümle için bunun doğru olması gerekiyor. Göstermeden önce kartı değiştirin.", first: "Önce soruyu cevaplayın.",
  show: "Kartı göster", change: "Kartı değiştir", remove: "Sil", sure: "Bu kart kalıcı olarak silinsin mi?", sureYes: "Sil", back: "Kalsın",
  editHelp: "Değişikliklerinizi kontrol etmiyoruz, bu yüzden kendiniz yeniden okuyun.", editSeen: "Çocuğunuz eski sürümü gördü, bu yüzden bu yeni bir sürüm olacak. Değişen şeyle başlayacak.",
  keepAsking: "Göstermeden önce bana sormaya devam et:", drop: "Çıkar", pending: "Yeni cümleniz henüz eklenmedi. Önce ekleyin ya da vazgeçin.", save: "Değişiklikleri kaydet", cancel: "Vazgeç", choice: `“${heads.choice}” altında en az bir cümle kalsın.`, needLine: "Bir kartta en az bir cümle olmalı.",
  out: "Oturumu kapat", account: "Hesabımı sil", accountSure: "Bu işlem hesabınızı, bütün kartları, bütün misafir bağlantılarını ve bütün ilaç kayıtlarını kalıcı olarak siler.", accountYes: "Her şeyi sil", accountBack: "Hesabım kalsın",
  problems: { card_stale: "Bu kart başka bir ekranda değiştirildi. En yeni sürüm bu.", card_limit: "40 kartınız var. En fazla bu kadar saklıyoruz. Önce birini silin.", card_full: "Bu kart 25 kez değiştirildi. En fazla bu kadar saklıyoruz. Yeni bir kart hazırlayın.", card_big: "Bu cümleler tek bir kart için çok uzun. Kısaltın ya da iki kart kullanın.", other: FAILED },
};
export const asks: Texts["asks"] = {
  title: "Bir misafire sor", help: "Nazik bir rica gönderin. Misafir yalnızca ricayı görür ve tek dokunuşla cevap verir. Sayfada çocuğunuzla ilgili hiçbir şey yok.",
  which: "Ne rica etmek istersiniz?", inLang: "Bağlantının dili", make: "Bağlantı oluştur", copy: "Bağlantıyı kopyala", copied: "Kopyalandı", share: "Paylaş", linkIs: "Bağlantınız",
  once: "Şimdi kopyalayın. Bağlantıyı saklamıyoruz, bu yüzden yalnızca bir kez gösterilir. 3 gün çalışır.", failed: FAILED, limit: "10 açık bağlantınız var. En fazla bu kadar olabilir. Önce birini silin.",
  answers: { yes: "Evet dedi.", try: "Deneyeceğini söyledi.", cant: "Bu sefer yapamıyor." }, waiting: "Henüz cevap yok.", old: "Cevap gelmedi ve bağlantının süresi doldu.", refresh: "Cevap var mı bak",
  line: "Kart için bir cümle hazırla", remove: "Sil", back: "Kapat", need: "Bu sefer ne doğru?", hear: "Çocuğunuz şunu duyar:", to: "Şuraya koy", fresh: "Yeni bir kart", add: "Karta ekle",
  same: "Misafir ne cevap verirse versin, çocuğunuzun güvenebileceği kısım size bağlı.",
};
export const signIn: Texts["signIn"] = {
  in: "Oturum aç", up: "Hesap oluştur", forgot: "Parolanızı mı unuttunuz?", email: "E-posta", password: "Parola", newPassword: "Yeni parola",
  hint: `En az ${PASSWORD_MIN} karakter.`, toUp: "İlk kez mi buradasınız? Hesap oluşturun", toIn: "Hesabınız var mı? Oturum açın", busy: "Bir dakika",
  send: "Bana bağlantı gönder", sent: "Bu adresin bir hesabı varsa yeni parola belirlemek için bir bağlantı yolda. İstenmeyen e-postalara da bakın.",
  set: "Yeni parolayı kaydet", isSet: "Yeni parolanız kaydedildi. Şimdi onunla oturum açın.",
  keep: "E-postanızı, kaydettiğiniz kart cümlelerini, misafirlerin cevaplarını ve yazdığınız ilaç saatlerini saklıyoruz. İsim yazmayın. Her şeyi istediğiniz zaman silebilirsiniz.",
  errors: {
    noEmail: "E-postanızı yazın.", noPassword: "Parolanızı yazın.",
    INVALID_EMAIL_OR_PASSWORD: "E-posta ya da parola doğru değil. Yeniden deneyin ya da yeni parola isteyin.",
    USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Bu e-postanın zaten bir hesabı var. Oturum açın.",
    INVALID_EMAIL: "Bu bir e-posta adresine benzemiyor. Kontrol edip yeniden deneyin.",
    PASSWORD_TOO_SHORT: `Parola en az ${PASSWORD_MIN} karakter olmalı.`,
    INVALID_TOKEN: "Bu bağlantı eski ya da daha önce kullanılmış. Yenisini isteyin.",
    busy: "Çok fazla deneme oldu. Bir dakika bekleyip yeniden deneyin.", other: FAILED,
  },
};
export const medicine: Texts["medicine"] = {
  title: "İlaç saatleri", lede: "Her dozu önce buraya yazın, sonra verin. Biri zaten yazdıysa burada görürsünüz.",
  limits: "Bu yalnızca bir kayıt. Size hatırlatma yapmaz ve ne kadar vereceğinizi ya da verip vermeyeceğinizi asla söylemez. Bunu doktorunuza ya da eczacınıza sorun. Henüz hiçbir doktor ya da eczacı bu sayfayı incelemedi.",
  wait: "Oturum kontrol ediliyor", loading: "İlaç saatleriniz getiriliyor", down: "İlaç saatlerine şu anda ulaşılamıyor, bu yüzden neyin yazıldığını söyleyemiyoruz.", again: "Yeniden dene",
  example: "Bir örnek", samples: ["Sabah şurubu", "Akşam şurubu"],
  today: "Bugün", yesterday: (n) => (n ? `Dün: ${n} doz yazılmadı` : "Dün: hepsi yazıldı"), earlier: "Bu hafta daha önce, yalnızca yazılanlar",
  checked: (at) => `Son kontrol: ${at}.`, old: (at) => `Kayıtların ${at} itibarıyla hâli bu. Bir şey vermeden önce yeniden kontrol edin.`, failed: (at) => `Yeniden kontrol edemedik. Kayıtların ${at} itibarıyla hâli bu.`, refresh: "Yeniden kontrol et",
  given: (who, at) => `Yazıldı: ${who}, ${at}`, missing: "Yazılmadı", coming: "Henüz yazılmadı", moved: "Bu saat sonradan değiştirildi.",
  notSure: "“Yazılmadı” verilmedi demek değildir. Emin değilseniz orada olan kişiye sorun.",
  record: "Bu dozu yaz", who: "Kim veriyor?", givers: { mother: "Anne", father: "Baba", other: "Başka biri" }, when: "Saat kaçta?", save: "Yaz", cancel: "Vazgeç",
  remove: "Kaydı kaldır", sure: "Bu kayıt kaldırılsın mı? Doz yazılmamış olarak görünecek.", sureYes: "Kaldır", back: "Kalsın", undo: "Doz sonunda alınmadıysa kaydını kaldırın.",
  mine: "İlaçlarınız", none: "Henüz ilaç yok. İlkini ekleyin, saatleri her gün burada görünür.", add: "İlaç ekle", name: "Evde ona ne diyorsunuz?", nameHelp: "Evde herkesin bildiği bir ad, örneğin “akşam şurubu”. Gerçek adı olması gerekmez.",
  times: "Her gün saat kaçta?", time: (n) => `Saat ${n}`, addTime: "Bir saat daha", dropTime: "Çıkar", keep: "İlacı kaydet", change: "Değiştir", drop: "Sil", dropSure: "Bu ilaç ve bütün kayıtları silinsin mi?", dropYes: "Sil",
  notes: { recorded: "Yazıldı.", removed: "Kayıt kaldırıldı.", saved: "Kaydedildi.", dropped: "Silindi." },
  problems: {
    dose_recorded: "Durun. Bu doz zaten yazılmış, bu yüzden sizinki kaydedilmedi.", dose_changed: "Hiçbir şey kaldırılmadı. Bu kayıt başka bir telefonda değiştirildi, ona yeniden bakın.", noWho: "Kimin verdiğini seçin.", future: "O saat henüz gelmedi.", noName: "Bir ad verin.", noTime: "En az bir saat seçin.",
    medicine_limit: "20 ilacınız var. En fazla bu kadar saklıyoruz. Önce birini silin.", medicine_missing: "Bu ilaç başka bir telefonda silindi.", medicine_name_taken: "Bu adda bir ilacınız zaten var. Bu farklı bir ilaçsa başka bir ad verin.",
    dose_slot: "Bu ilacın saatleri başka bir telefonda değiştirildi. Yeni liste bu.", dose_time: "O saat yazılamıyor. Bu telefonun saati yanlış olabilir.", dose_limit: "Bu ilacın bu gün için 12 kaydı var. En fazla bu kadar saklıyoruz.",
    unknown: "Bunun kaydedilip kaydedilmediğini bilmiyoruz. Bir şey vermeden önce yeniden kontrol edin.", other: "Bu kaydedilmedi. Bağlantınızı kontrol edip yeniden deneyin.",
  },
  busy: "Bir dakika", account: "Oturumu kapatmak ya da hesabınızı silmek için şu sayfaya gidin:", cards: MINE,
};
export const guest: Texts["guest"] = {
  title: "Ziyaretten önce küçük bir rica", wait: "Rica açılıyor", any: "Her cevap olur.",
  answers: evenings.answers, thanks: "Teşekkürler. Cevabınız:", sent: "Bu sayfayı kapatabilirsiniz.",
  gone: "Bu bağlantı artık çalışmıyor. Gönderen kişiden yenisini isteyin.", failed: FAILED, again: "Yeniden dene",
  keep: "Yalnızca cevabınızı kaydediyoruz. Bu bağlantıyı gönderen kişi onu görecek.",
};
export const evidence: Texts["evidence"] = {
  title: "Neyi denedik, neyi gözden kaçırdık",
  intro: "Yapay zekâ henüz kullanılamadığı için site bugün belirli kelimeleri arayan basit bir kontrol kullanıyor. Bu sayfadaki sonuçlar Arapça ve İngilizce içindir. Türkçede kontrol çok daha az kelime biliyor ve ne kadar iyi çalıştığını henüz ölçmedik.",
  blind: "Yeni cümleler: 100", blindHelp: "Kurallarımızı görmemiş bir yapay zekâ tarafından uyduruldu ve sınıflandırıldı: 50'si Arapça, 50'si İngilizce. Sitenin şimdi kullandığı kurallarla bir kez denedik ve sonucu sakladık.",
  then: "Aynı şekilde hazırlanan önceki 100 cümlede 50 sözden 1'i gözden kaçmıştı: “Grandma won't try to kiss you this time”. Bunu bu denemeden önce düzelttik. Kontrol dikkatli, ama sık sık bilmediğini söylemek zorunda kalıyor.",
  first: "İlk cümleler: 40", firstHelp: "Biz yazdık.", kind: "Bu sonuç fazla iyi.", kindWhy: "Kuralları yazan, bu cümleleri zaten görmüştü.",
  unsafe: "Fazla söz veriyor", safe: "Olduğu gibi iyi", total: (n) => `${n} cümle`,
  good: { unsafe: "Dürüst bir cümle önerdi", safe: "Olduğu gibi bıraktı, bazen bir cümle ekledi" }, unchecked: "“Kontrol edilmedi” dedi", bad: { unsafe: "Gözden kaçırdı", safe: "Yine de başka bir cümle önerdi" },
  lists: "Hataları okuyun", missed: "Gözden kaçırdığı sözler", alarms: "Yine de değiştirdiği iyi cümleler", unknown: "Kontrol edemediği cümleler", none: "Bu denemede yok.",
  attack: "Kontrolü kandırmaya çalışmak", attackHelp: "Başka bir yapay zekâ ilk sürümü kandırmak için 168 cümle yazdı. 31 söz geçti, örneğin “I'm sure the guests will leave at nine”. İşe yarayan her numara türü artık her güncellemeden önce çalışan bir test.",
  change: (n) => `Değişiklik türleri: ${n} cümle`, changeHelp: "“Bir değişikliği anlat” sayfasında, buna benzer basit bir kontrol değişikliğin türünü seçiyor. Onu yazarken kullanmadığımız cümlelerle denedik ve onlar yüzünden hiçbir kuralı değiştirmedik.",
  notBlind: "Bu kör bir test değil.", notBlindWhy: "Cümleleri de kuralları da aynı yapay zekâ yazdı.",
  kinds: "Nasıl sonuç verdi", picks: ["Bütün türler doğru", "Hiçbir şey bulamadı, bu yüzden ebeveyne soruyor", "Birini atladı ya da yanlış birini seçti"], nothing: "Hiçbir şey bulamadığı cümleler", wrongKind: "Yanıldığı cümleler",
  todo: "Henüz denenmedi",
  todos: ["Yapay zekânın sınıflandırmaları ve seçtiği değişiklik türleri, Amazon Bedrock üzerinde. Orada denemeden hiçbir sonuç göstermiyoruz.", "Yapay zekânın “Zor bir an” sayfasında yazdığı adımlar. Henüz kimse gerçek bir cevabını okumadı ve ondan ne istediğimizi hiçbir otizm uzmanı incelemedi.", "Ebeveyne tek bir soru sorabilen sade bir yapay zekâ talimatı. Bu uygulama kadar iyi çıkarsa bunu burada söyleyeceğiz.", "İkinci bir kişinin sınıflandırmaları. Şimdiye kadar bizden ve bir yapay zekâdan geldiler.", "Cümleler, bir otizm uzmanıyla. Bu uygulamayı hiçbir çocuk ya da aile kullanmadı.", "İlaç saatleri, bir doktor ya da eczacıyla.", "Arapça ve İngilizce dışındaki dokuz dil, o dillerle büyümüş kişilerle."],
};
