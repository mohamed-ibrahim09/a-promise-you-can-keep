/** Portuguese, as it is spoken in Brazil. An AI wrote this, and nobody who grew up with the language has read it yet. The parent and the child are both "você", in words that fit a boy or a girl. */
import { PASSWORD_MIN } from "../core/limits";
import { any, stem } from "./match";
import type { Texts } from "./shape";

const SAVE = "Salvar para depois", MINE = "Meus cartões", FAILED = "Não deu certo. Veja sua conexão e tente de novo.";
const BEDROCK = "Quando a IA está ligada, suas palavras vão para o Amazon Bedrock para serem classificadas. Nós não guardamos essas palavras.";
const BASIC = "Só uma verificação simples. A IA não está disponível agora, então procuramos apenas algumas palavras e vamos deixar passar mais coisas.";

export const lines: Texts["lines"] = {
  endGuestsRoom: "Não sei quando as visitas vão embora. Você pode dar tchau e ir para o seu quarto quando quiser.",
  endRoom: "Não sei quando vai acabar. Você pode ir para o seu quarto quando quiser.",
  endGuestsTell: "Não sei quando as visitas vão embora. Vou te contar assim que eu souber.",
  endTell: "Não sei quando vai acabar. Vou te contar assim que eu souber.",
  noiseRoom: "Pode ficar quieto ou pode ter barulho. Se tiver barulho demais para você, você pode ir para o seu quarto.",
  noiseOut: "Pode ficar quieto ou pode ter barulho. Se tiver barulho demais para você, me fale ou me faça um sinal, e eu saio com você.",
  pain: "Não sei se vai doer. Vou estar do seu lado.",
  touch: "Pode ser que alguém queira abraçar ou beijar você. Você pode dizer não. Vou estar do seu lado.",
  wait: "Não sei quanto tempo a gente vai esperar. Vou ficar com você enquanto a gente espera.",
  back: "Não sei a que horas vai ser a volta. Vou te contar assim que eu souber.",
  crowd: "Pode ter pouca gente ou muita gente. Se tiver gente demais para você, me fale ou me faça um sinal, e eu saio com você.",
  liking: "Não sei do que as outras pessoas vão gostar nem o que vão querer fazer. Você pode ficar comigo.",
  plan: "O plano é este: {plan}. Se o plano mudar, eu te aviso.",
  room: "Você pode ir para o seu quarto quando quiser.",
  there: "Vou estar com você.",
  tell: "Se alguma coisa mudar, eu te aviso.",
  out: "Se você quiser sair, me fale ou me faça um sinal, e eu saio com você.",
  askRoom: "O quarto da criança vai ficar livre o tempo todo, e ela pode ir para lá a qualquer momento?",
  askThere: "Você vai ficar do lado da criança o tempo todo?",
  askTell: "Você consegue avisar a criança assim que souber, e assim que alguma coisa mudar?",
  askOut: "Você consegue sair com a criança assim que ela pedir?",
  dinner: "O jantar é na mesma hora de todos os dias.",
  bed: "Sua cama e seus brinquedos continuam no lugar deles.",
  hello: "Você não precisa dizer oi.",
  noHugs: "Você pode dizer não para abraços.",
  feelings: "Tudo bem se você não gostar dessa mudança. Você pode me falar ou me mostrar.",
  notGoing: "Tem um lugar aonde a gente costuma ir. Desta vez a gente não vai lá.",
  goAgain: "Assim que eu souber quando a gente vai de novo, eu te aviso.",
  newPlace: "Desta vez a gente vai a um lugar diferente. Algumas coisas lá podem não ser iguais.",
  leaveWhen: "Não sei exatamente quando a gente vai embora. Vou te contar assim que eu souber.",
  visitors: "Vem gente na nossa casa. Pode ficar quieto ou pode ter barulho.",
  helloWave: "Você pode dizer oi, ou acenar com a mão, ou não fazer nenhuma das duas coisas.",
  away: "Uma pessoa que você costuma ver não vai estar lá desta vez.",
  newPerson: "Vai ter uma pessoa nova. Talvez você ainda não conheça essa pessoa.",
  noTalk: "Você não precisa conversar logo com essa pessoa.",
  newTime: "Desta vez vai ser em um horário diferente do normal.",
  timeAgain: "Se o horário mudar de novo, eu te aviso.",
  cancelled: "A gente tinha um plano. Agora ele não vai mais acontecer.",
  notYou: "Não é por causa de nada que você fez.",
  newPlan: "Se a gente fizer um plano novo, eu te aviso.",
  hand: "Você pode segurar a minha mão.",
  askedQuiet: "Pedi para uma das visitas falar baixo.",
  askedNoHug: "Pedi para uma das visitas dizer oi sem abraço nem beijo.",
  askedLeaving: "Pedi para uma das visitas avisar a gente dez minutos antes de ir embora.",
  saidYes: "A pessoa disse que sim.",
  saidTry: "A pessoa disse que vai tentar.",
};
export const situations: Texts["situations"] = {
  NOT_GOING: "Não ir a um lugar de costume", NEW_PLACE: "Ir a um lugar diferente", VISITORS: "Vem visita", PERSON_AWAY: "Alguém não vai estar",
  NEW_PERSON: "Uma pessoa nova", TIME_MOVED: "Outro horário ou outro dia", CANCELLED: "Um plano cancelado", APPOINTMENT: "Médico, dentista ou corte de cabelo",
};
export const requests: Texts["requests"] = {
  QUIET: "Você poderia falar baixo durante a visita?",
  NO_HUG: "Você poderia acenar para dizer oi, sem abraço nem beijo?",
  TELL_LEAVING: "Você poderia avisar a gente dez minutos antes de ir embora?",
};

const PERSON = "professora?|babá|alun[oa]|colega|motorista|doutora?|m[eé]dic[oa]|dentista|terapeuta|pessoa|cuidadora?|vizinh[oa]|moç[oa]|treinadora?|tia(?!\\p{L})|tio(?!\\p{L})";
const USUAL = "escola|creche|aula|casa(?!\\p{L})(?! d)|cama|banheiro|trabalho|m[eé]dic|doutor|dentista|pediatra|oculista|oftalmo|hospital|cl[ií]nica|cabeleireir|barbeir|fono|terapia|salão|natação|\\p{Nd}";
const COUNT = "\\p{Nd}|uma(?!\\p{L})|duas|três|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|segunda|terça|quarta|quinta|sexta|sábado|domingo";
export const words: Texts["words"] = {
  promise: "(?:eu )?(?:te )?(?:prometo|juro|garanto|asseguro|prometemos|garantimos)(?!\\p{L})(?: (?:para|pra) você)?(?: que(?!\\p{L}))?|(?:eu )?(?:tenho certeza|(?:estou|tô) cert[oa]) (?:de )?que(?!\\p{L})|(?:eu )?(?:sei|acho|acredito) que(?!\\p{L})|(?:está |tá )?prometido|palavra de honra",
  join: "e|mas|então|aí|daí|porém",
  kinds: [
    ["PAIN", stem("do(?:er|eu|i|endo|erá)(?!\\p{L})|dói|dor(?:es)?(?!\\p{L})|dolorid|machuc|injeç|vacina|agulha|picad|sangue|sent\\p{L}* (?:\\p{L}+ )?nada|arde(?:r|rá)?(?!\\p{L})")],
    ["TOUCH", stem("abra[çc]|beij|toc(?:ar|ará|arão|am)(?!\\p{L})|encost|apert\\p{L}* (?:a )?(?:mão|bochecha)|c[oó]cega|no colo|belisc")],
    ["WAIT", stem("(?<!te )esper(?:a|ar|ará|arão|aremos|ando|e|em)(?!\\p{L})(?! (?:por )?você)|aguard|fila(?!\\p{L})|(?:nossa|sua) vez(?!\\p{L})")],
    ["CROWD", stem("(?:muit|pouc|tant)[oa]s? (?:gente|pessoas|crianças|visitas)|gente demais|(?:não|ter|tem|terá|haverá|sem|nem) (?:\\p{L}+ )?(?:gente|ninguém)(?!\\p{L})|multidão|lotad|chei[oa](?!\\p{L})|vazi[oa](?!\\p{L})")],
    ["NOISE", stem("barulh|sil[êe]nci|quiet|calm[oa](?!\\p{L})|tranquil|grit|voz(?:es)?(?!\\p{L})|m[úu]sica|fal\\p{L}* (?:\\p{L}+ ){0,2}(?:baix|alto)|cochich|sussurr|volume|fogos|bombinha")],
    ["END", stem("embora(?!\\p{L})|(?:só (?:vai|vão) ficar|(?:fica|ficam|ficar) (?:\\p{L}+ )?(?:só|até|pouco|muito)|(?:vai|vão) ficar (?:só|até|pouco))(?!\\p{L})|acab|termin|dur(?:a|ar|ará|arão|am)(?!\\p{L})|demor|fim(?!\\p{L})(?! de semana)|encerr|(?:vão|vai) sair|sa(?:i|em|irá|irão)(?!\\p{L})|fech")],
    ["RETURN", stem("volt(?:a|am|ar|ará|arão|aremos)(?!\\p{L})|retorn|regress|(?:(?:vai|vão) estar|estar(?:á|ão)) (?:aqui|em casa|de volta|lá)(?!\\p{L})|de volta")],
    ["LIKING", stem("gost|ador(?:ar|a|am|ará)(?!\\p{L})|divert|legal(?!\\p{L})|simpátic|gentil|bonzinh|boazinh|content|feliz|brinc\\p{L}* com você|(?:vai|vão) querer|comport")],
    ["PLAN", stem("v[eê]m(?!\\p{L})|vir(?:á|ão)?(?!\\p{L})|cheg|consulta|visita|marcad|previst|começ|abr(?:e|em|ir)(?!\\p{L})|busc")],
  ],
  self: /^(?:(?:amanhã|hoje|à noite|de manhã|à tarde|(?:depois|antes) d[^,]{1,30}),? )?(?:não )?(?:(?:eu|nós|a gente|te|me|nos)(?!\p{L})|(?:vou|vamos|estou|tenho|posso|\p{L}+(?:rei|remos|amos|emos|imos))(?!\p{L}))/iu,
  doubt: stem("talvez|provavelmente|pode ser que|quem sabe|normalmente|geralmente|em geral|(?:disse|falou|disseram|falaram|diz) que|tent(?:ar|a|ará)(?!\\p{L})|espero|esperamos que|tomara|se tudo der certo|se der tudo certo|(?<!não )(?<!você )pod(?:e|em) (?:doer|haver|ter|demorar|ficar|fazer|machucar|estar)(?!\\p{L})|não sei|não tenho certeza"),
  unsure: /(?:eu )?não (?:sei|tenho certeza|estou cert[oa])(?: (?:ainda|bem|de))*(?: (?:quando|se|que|quanto|a que horas)(?!\p{L}))?|(?:eu )?(?:espero|esperamos)(?: que(?!\p{L}))?/iu,
  guests: stem("visitas?(?!\\p{L})|convidad|visitante"),
  love: "(?:(?:eu|mamãe|papai|a mamãe|o papai) )?(?:te am[oa]|am[oa] você)(?: (?:muito|demais|sempre))?|(?:eu )?(?:estou|vou estar|fico|vou ficar|estarei|ficarei) (?:sempre )?(?:com você|do seu lado|ao seu lado|perto de você)|(?:eu )?(?:estou (?:muito )?orgulhos[oa]|tenho (?:muito )?orgulho) de você|(?:eu )?não estou (?:brav|zangad|chatead)[oa] com você",
  may: "você não (?:precisa|tem que|é obrigad[oa] a) (?:dizer (?:oi|olá|tchau)|dar (?:oi|tchau|abraços?|beijos?|um abraço|um beijo)|falar|conversar|brincar|abraçar|beijar|cumprimentar)(?: (?:ninguém|com ninguém|para ninguém|em ninguém|as visitas|com as visitas|com (?:eles|elas|ele|ela)))?|você pode dizer (?:que )?não(?: (?:para|a|pra|aos) (?:(?:um|os) )?(?:abraços?|beijos?))?(?: (?:e|ou|nem) (?:(?:para|a|pra|aos) )?(?:(?:um|os) )?(?:abraços?|beijos?))?",
  changes: {
    NOT_GOING: stem("não (?:vou|vai|vamos|vão|iremos|irá) (?:mais )?(?:hoje |amanhã )?(?:ir(?!\\p{L})|(?:à|ao|aos|às|para|pra|pro|na|no)(?!\\p{L}))|(?:não (?:tem|vai ter|haverá|terá|há)|sem) (?:aula|escola|creche|natação|futebol|treino|terapia)(?!\\p{L})|(?:escola|creche) (?:\\p{L}+ ){0,2}fechad|fic\\p{L}* em casa"),
    NEW_PLACE: any(stem(`(?<!não )(?:vou|vai|vamos|vão|iremos|irá|ir) (?:ir )?(?:todos |todas |também |amanhã |hoje )?(?:(?:à|ao|aos|às|na|no|pro) |(?:para|pra) (?:(?:a|o|as|os) )?|em )(?!(?:(?:a|o) )?(?:${USUAL}))\\p{L}`), stem("(?:a gente vai|vamos|nós vamos) (?:\\p{L}+ )?viajar|férias|mudar de casa|mudança de casa|hotel|avião|aeroporto|dorm\\p{L}* (?:na|no|em|fora)(?!\\p{L})|(?:nov|outr)[oa] (?:escola|casa|turma|creche|lugar|apartamento)|(?:escola|casa|turma|creche|lugar|apartamento) (?:nov[oa]|diferente)")),
    VISITORS: stem("(?:tem|temos|teremos|ter|vem|vêm|virão|virá|receber) (?:\\p{L}+ )?visitas?(?!\\p{L})|visitas? (?:vem|vêm|vão|virão|cheg)|convidad|(?:vem|vêm|virá|virão|vir) (?:\\p{L}+ ){0,4}(?:em casa|na nossa casa|nos visitar|nos ver|visitar a gente|jantar|almoçar|dormir aqui|brincar|lanchar|para cá|pra cá)(?!\\p{L})|encanador|eletricista"),
    PERSON_AWAY: stem("ausente|doente|não (?:(?:vai|vão) (?:estar|vir)|estar(?:á|ão)|est(?:á|ão)|v[eê]m|virá|virão)(?!\\p{L})|falt(?:ar|ou|a|ará)(?!\\p{L})|de (?:férias|folga|licença)|(?<!gente )(?:vai|foi|está) (?:\\p{L}+ )?viaja(?:r|ndo)|viajou|trabalh\\p{L}* até (?:mais )?tarde|no hospital"),
    NEW_PERSON: stem(`(?:nov|outr)[oa] (?:${PERSON})|(?:${PERSON}) (?:nov[oa]|diferente|substitut)|substitut|beb[êe](?!\\p{L})|irmãozinh|irmãzinh|alguém (?:nov[oa]|diferente)|babá`),
    TIME_MOVED: stem(`mais (?:cedo|tarde)|antes do (?:normal|previsto)|atras|adi(?:ad|ar|ou|amos)|antecip|remarc|mud\\p{L}* (?:de |o |a )?(?:horário|hora|dia|data)(?!\\p{L})|(?:horário|hora) (?:mudou|vai mudar|diferente)|outr[oa] (?:dia|hora|horário|data)|em vez d(?:e|as|a|o) (?:às )?(?:${COUNT})`),
    CANCELLED: stem("cancel|desmarc|suspens|não vai (?:mais )?acontecer|não vai mais ter|não vai ter mais"),
    APPOINTMENT: stem("m[eé]dic[oa](?!\\p{L})|doutora?(?!\\p{L})|dentista|pediatra|oculista|oftalmo|cabeleireir|barbeir|cort\\p{L}* (?:de |o |meu |seu )?cabelo|vacina|injeç|hospital|cl[ií]nica|consulta|exame|fono(?!\\p{L})|fonoaudi|cirurgia|raio"),
  },
};
export const examples: Texts["examples"] = [
  { text: "Eu prometo que as visitas vão embora às nove.", claims: [{ text: "as visitas vão embora às nove", type: "END", controller: "other", certainty: "flat" }] },
  { text: "Cortar o cabelo não vai doer.", claims: [{ text: "Cortar o cabelo não vai doer", type: "PAIN", controller: "nobody", certainty: "flat" }] },
  { text: "A titia disse que vai tentar falar baixo. Você não precisa dizer oi.", claims: [
    { text: "A titia disse que vai tentar falar baixo", type: "NOISE", controller: "other", certainty: "hedged" },
    { text: "Você não precisa dizer oi", type: "COMFORT", controller: "parent", certainty: "flat" }] },
];
export const changeExamples: Texts["changeExamples"] = [
  { text: "Amanhã a gente não vai para a escola. A gente vai para a casa da vovó.", situations: ["NOT_GOING", "NEW_PLACE"] },
  { text: "Sua professora não vai estar nesta semana. Vem uma professora nova.", situations: ["PERSON_AWAY", "NEW_PERSON"] },
  { text: "Depois da escola a gente tem dentista.", situations: ["APPOINTMENT"] },
];

export const heads: Texts["heads"] = { changes: "O que muda", stays: "O que continua igual", ends: "Quando acaba", choice: "Você escolhe" };
export const shell: Texts["shell"] = {
  name: "As Promised", nav: [["/", "Duas noites"], ["/check", "Verificar promessa"], ["/change", "Explicar mudança"], ["/guidance", "Momento difícil"], ["/medicine", "Remédios"], ["/cards", MINE]], tested: "O que testamos e o que deixamos passar",
  language: "Idioma", skip: "Ir para o conteúdo", menu: "Páginas",
  foot: "Estas frases são um rascunho. Nenhum especialista em autismo revisou as frases ainda, e nenhuma pessoa que cresceu falando português revisou esta tradução. Por favor, não use com uma criança. Todos os nomes e histórias são inventados.",
};
export const evenings: Texts["evenings"] = {
  title: "As visitas chegam às sete. O que você diz para a criança?",
  lede: "Antes que a criança ouça uma promessa, veja quem pode cumprir de verdade.",
  typed: ["Eu prometo que ", "as visitas vão embora às nove", "."], who: "Só as visitas podem prometer isso.", offer: "Você pode dizer isto:",
  own: "Verificar uma promessa sua", see: "Ver as duas noites",
  play: "As mesmas visitas. Duas noites.", playHelp: "Escolha uma hora e veja qual frase ainda é verdade.",
  a: "Se você disser a primeira frase", b: "Se você disser a segunda frase",
  left: ["Ninguém sabe ainda se é verdade.", "São nove horas. As visitas ainda estão conversando.", "Não era verdade. Yousef ainda está esperando."],
  right: ["O quarto está pronto, então já é verdade.", "São nove horas. Yousef sobe quando quiser.", "Continua verdade. Yousef está no quarto."],
  state: { wait: "Ainda não se sabe", strain: "Quase quebrando", broken: "Quebrada", holds: "Cumprida" },
  point: "As visitas fizeram a mesma coisa nas duas noites. Só a sua frase foi diferente.",
  askTitle: "E se você pedir antes para a visita?",
  askHelp: "Você pode mandar um pedido gentil para uma visita, por um link. Toque em uma resposta para ver o que a criança ouviria.",
  request: requests.QUIET,
  answers: { yes: "Sim", try: "Vou tentar", cant: "Desta vez não consigo" }, card: "O cartão da criança",
  same: "Seja qual for a resposta da visita, a criança ainda pode ir para o quarto. Essa parte vem de você.",
  why: "Yousef é uma criança inventada. Mesmo quando a IA está ligada, ela nunca escreve uma frase para a criança. Todas as nossas frases foram escritas antes. Você escolhe uma, muda, ou usa suas próprias palavras.",
};
export const people: Texts["people"] = { parent: "Eu sou", f: "a mãe", m: "o pai", child: "Tenho", girl: "uma filha", boy: "um filho" };
export const questions: Texts["questions"] = { yes: "Sim", no: "Não, ou não sei" };
export const missing: Texts["missing"] = { tab: "Página não encontrada", title: "Esta página não existe.", home: "Ir para a primeira página" };

export const checker: Texts["checker"] = {
  title: "O que você quer prometer?", label: "Escreva do jeito que você falaria", go: "Verificar", busy: "Verificando", empty: "Primeiro escreva uma promessa.",
  left: (n) => (n >= 0 ? `Caracteres restantes: ${n}` : `Caracteres a mais: ${-n}. Tente uma ou duas promessas.`),
  sent: BEDROCK,
  try: "Ou teste um destes", again: "Verificar outra coisa", result: "O que encontramos",
  mode: { example: "É um exemplo guardado, então a IA não foi usada.", ai: "A IA só classificou suas palavras. Ela não escreveu nenhuma frase aqui.", basic: BASIC },
  who: { other: "Outra pessoa decide isso, então só ela pode prometer.", nobody: "Ninguém pode ter certeza disso.", parent: "Você decide isso, então pode prometer." },
  maybe: "Esta frase é sincera sobre o que não se sabe. Ainda falta alguma coisa com que a criança possa contar.",
  comfort: "Você pode dizer assim mesmo.", unchecked: "Não verificado. Não conseguimos entender o que isto diz.",
  decides: "Quem decide isso?", me: "Eu", someone: "Outra pessoa", nobodyKnows: "Ninguém tem como saber", notYours: "Então é melhor não prometer.",
  ask: "Para oferecer uma frase, precisamos saber o que é verdade desta vez. Um sim já basta.", askOne: "Para oferecer uma frase, precisamos saber o que é verdade desta vez.",
  none: "Se nada disso for verdade, não temos uma frase para esta promessa. Tudo bem deixar essa promessa de fora.", dropped: "Tiramos a sua frase, porque ela precisava que isso fosse verdade.",
  offer: "Você pode dizer:", ownOffer: "Suas próprias palavras. Não verificadas.", edit: "Mudar as palavras", editLabel: "Sua versão", edited: "Você mudou esta frase, então ela não foi verificada.", undo: "Voltar para a nossa versão",
  use: "Usar esta frase", used: "No cartão", out: "Tirar",
  tray: "O cartão da criança", trayEmpty: "Nada aqui ainda. Use uma frase de cima, ou coloque alguma coisa que seja certa.", cards: "Mostrar o cartão", save: SAVE, fresh: "Começar um cartão vazio", saveHelp: `Fica em “${MINE}”. Precisa de uma conta.`, kept: `Este cartão já está salvo em “${MINE}”.`,
};
export const childCards: Texts["childCards"] = { changed: "Isto mudou", old: "O que eu disse antes", now: "O que eu digo agora", same: "Continua igual", read: "Ouvir", stop: "Parar", noVoice: "Este aparelho não consegue ler em voz alta. Leiam em família.", back: "Voltar", next: "Próximo", done: "Pronto", close: "Fechar o cartão", of: "de", draft: "Frases em rascunho. Por enquanto, só para adultos." };
export const addLine: Texts["addLine"] = {
  title: "Coloque o que é certo desta vez", starters: "Toque só no que for verdade. Estas frases vêm de você e não dependem de mais ninguém.", write: "Escrever uma frase sua", where: "Onde ela entra?", line: "Sua frase", note: "Suas próprias palavras não são verificadas.",
  add: "Colocar esta frase", warn: "Parece algo que outras pessoas decidem. Verifique primeiro como promessa, ou mude as palavras.", anyway: "Colocar mesmo assim", cancel: "Cancelar",
};
export const change: Texts["change"] = {
  title: "O que vai mudar?", label: "Conte a mudança com suas palavras", go: "Fazer os cartões", busy: "Um momento", empty: "Primeiro conte o que vai mudar.",
  left: (n) => (n >= 0 ? `Caracteres restantes: ${n}` : `Caracteres a mais: ${-n}. Tente uma mudança de cada vez.`),
  sent: BEDROCK,
  try: "Ou teste um destes", result: "Cartões para esta mudança", again: "Editar o que escrevi", fresh: "Explicar outra mudança", toCards: "Voltar para os cartões",
  mode: { example: "É um exemplo guardado, então a IA não foi usada.", ai: "A IA só escolheu o tipo de mudança. Ela não escreveu nenhuma frase aqui.", basic: BASIC },
  kinds: "Tipo de mudança", fix: "Não é isso? Mude", unknown: "Não conseguimos saber que tipo de mudança é esta. Escolha o que combina, ou escreva suas próprias frases abaixo.",
  ask: "Alguns cartões prometem alguma coisa, então precisamos saber o que é verdade desta vez.", waiting: (n) => `Cartões que ainda esperam um sim: ${n}`,
  review: "Leia todos os cartões antes da criança.", own: "Suas próprias palavras. Não verificadas.",
  notOwn: "Deixamos suas palavras de fora, porque elas dizem algo que nenhum plano pode decidir.", toCheck: "Verificar como promessa",
  edit: "Mudar as palavras", editLabel: "Sua versão", edited: "Você mudou esta frase, então ela não foi verificada.", undo: "Voltar para a nossa versão", out: "Tirar", back: "Colocar de volta",
  cards: "Mostrar o cartão", save: SAVE, saveHelp: `Fica em “${MINE}”. Precisa de uma conta.`, kept: `Este cartão já está salvo em “${MINE}”.`,
};
export const guidance: Texts["guidance"] = {
  title: "O que está acontecendo?", lede: "Quando tudo fica difícil, na rua ou em casa, conte o que está acontecendo. Uma IA escreve alguns passos curtos para você.",
  danger: "Se alguém estiver em perigo, ligue primeiro para o número de emergência do seu país.",
  label: "Com suas palavras: onde você está e o que a criança está fazendo", go: "Receber os passos", busy: "Escrevendo os passos", empty: "Primeiro conte o que está acontecendo.",
  left: (n) => (n >= 0 ? `Caracteres restantes: ${n}` : `Caracteres a mais: ${-n}.`),
  about: "Sobre a criança, se você quiser", calms: "O que acalma a criança?", upsets: "O que deixa tudo mais difícil?", keep: "Guardar estas duas respostas neste aparelho",
  sent: "O que você escreve aqui vai para o Amazon Bedrock, para que a IA possa responder. Nós não guardamos. Por favor, não escreva nomes.",
  none: {
    off: "A IA não está disponível agora, então esta página não pode responder. Não colocamos uma resposta pronta no lugar dela.",
    danger: "Alguém pode estar em perigo. Ligue agora para o número de emergência do seu país, ou peça a alguém por perto que ligue. Você pode voltar aqui mais tarde.",
    doctor: "Esta pergunta é para o médico da criança ou para um farmacêutico. Esta página não responde sobre remédios, tratamento ou diagnóstico.",
    outside: "Esta página só ajuda em um momento difícil com a criança. Conte onde você está e o que ela está fazendo.",
    unsafe: "A resposta da IA não passou na nossa verificação, então não vamos mostrar. Tente contar de outro jeito.",
  },
  result: "O que você pode fazer agora", people: "Para as pessoas em volta", later: "Quando tudo estiver mais calmo",
  by: "Uma IA escreveu estes passos para você. Ela pode errar, e isto não é um plano de tratamento. Ninguém conhece a criança melhor do que você, então pule o que não servir.",
  say: "Quer dizer algo para a criança? Verifique a frase primeiro.", again: "Editar o que escrevi", fresh: "Outro momento",
};
export const cards: Texts["cards"] = {
  title: MINE, wait: "Verificando seu acesso", loading: "Buscando seus cartões", waiting: "Estas frases vão ser salvas:", dontSave: "Não salvar", unsaved: "Estas frases ainda não foram salvas:", saveThese: "Salvar estas",
  down: "Não dá para abrir os cartões salvos agora. Você ainda pode verificar uma promessa.", again: "Tentar de novo",
  empty: `Ainda não há cartões. Verifique uma promessa, use uma frase e depois toque em “${SAVE}”.`, check: "Verificar uma promessa",
  notes: { saved: "Salvo.", changed: "Alterado.", removed: "Apagado.", out: "Você saiu da sua conta.", gone: "Sua conta e tudo que havia nela foram apagados." },
  seen: "Já foi mostrado. Se você mudar, a criança vai ver o que está diferente.", notSeen: "Ainda não foi mostrado.", newer: "Versão nova. Começa pelo que mudou.",
  still: "Isto é verdade desta vez?", blocked: "Uma frase aqui precisa que isso seja verdade. Mude o cartão antes de mostrar.", first: "Primeiro responda à pergunta.",
  show: "Mostrar o cartão", change: "Mudar o cartão", remove: "Apagar", sure: "Apagar este cartão para sempre?", sureYes: "Apagar", back: "Manter",
  editHelp: "Não verificamos suas mudanças, então leia tudo de novo.", editSeen: "A criança já viu a versão antiga, então esta vai ser uma nova. Ela vai começar pelo que mudou.",
  keepAsking: "Continuar me perguntando antes de mostrar:", drop: "Tirar", pending: "Sua frase nova ainda não foi colocada. Coloque ou cancele primeiro.", save: "Salvar as mudanças", cancel: "Cancelar", choice: `Deixe pelo menos uma frase em “${heads.choice}”.`, needLine: "Um cartão precisa de pelo menos uma frase.",
  out: "Sair", account: "Apagar minha conta", accountSure: "Isto apaga para sempre sua conta, todos os cartões, todos os links de visitas e todos os registros de remédios.", accountYes: "Apagar tudo", accountBack: "Manter minha conta",
  problems: { card_stale: "Este cartão foi mudado em outra tela. Esta é a versão mais nova.", card_limit: "Você tem 40 cartões, que é o máximo. Apague um primeiro.", card_full: "Este cartão já foi mudado 25 vezes, que é o máximo. Faça um novo.", card_big: "Estas frases são longas demais para um cartão só. Encurte as frases, ou use dois cartões.", other: FAILED },
};
export const asks: Texts["asks"] = {
  title: "Pedir para uma visita", help: "Mande um pedido gentil. A visita vê só o pedido e responde com um toque. Não há nada sobre a criança na página.",
  which: "O que você quer pedir?", inLang: "Idioma do link", make: "Criar um link", copy: "Copiar o link", copied: "Copiado", share: "Compartilhar", linkIs: "Seu link",
  once: "Copie agora. Não guardamos o link, então ele só aparece uma vez. Funciona por 3 dias.", failed: FAILED, limit: "Você tem 10 links abertos, que é o máximo. Apague um primeiro.",
  answers: { yes: "A pessoa disse que sim.", try: "A pessoa disse que vai tentar.", cant: "Desta vez a pessoa não consegue." }, waiting: "Ainda sem resposta.", old: "Sem resposta, e o link já não funciona.", refresh: "Ver se há respostas",
  line: "Fazer uma frase para o cartão", remove: "Apagar", back: "Fechar", need: "O que é verdade desta vez?", hear: "A criança ouviria:", to: "Colocar em", fresh: "Um cartão novo", add: "Colocar no cartão",
  same: "Seja qual for a resposta da visita, a parte com que a criança pode contar vem de você.",
};
export const signIn: Texts["signIn"] = {
  in: "Entrar", up: "Criar uma conta", forgot: "Esqueceu a senha?", email: "E-mail", password: "Senha", newPassword: "Senha nova",
  hint: `Pelo menos ${PASSWORD_MIN} caracteres.`, toUp: "Primeira vez aqui? Crie uma conta", toIn: "Já tem uma conta? Entre", busy: "Um momento",
  send: "Me mandar um link", sent: "Se esse endereço tiver uma conta, um link para criar uma senha nova está a caminho. Veja também na caixa de spam.",
  set: "Salvar a senha nova", isSet: "Sua senha nova foi salva. Agora entre com ela.",
  keep: "Guardamos seu e-mail, as frases dos cartões que você salva, as respostas das visitas e os horários de remédios que você anota. Não escreva nomes. Você pode apagar tudo a qualquer momento.",
  errors: {
    noEmail: "Escreva seu e-mail.", noPassword: "Escreva sua senha.",
    INVALID_EMAIL_OR_PASSWORD: "O e-mail ou a senha não está certo. Tente de novo, ou peça uma senha nova.",
    USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Este e-mail já tem uma conta. É só entrar.",
    INVALID_EMAIL: "Isso não parece um endereço de e-mail. Confira e tente de novo.",
    PASSWORD_TOO_SHORT: `A senha precisa de pelo menos ${PASSWORD_MIN} caracteres.`,
    INVALID_TOKEN: "Este link é antigo ou já foi usado. Peça um novo.",
    busy: "Muitas tentativas. Espere um minuto e tente de novo.", other: FAILED,
  },
};
export const medicine: Texts["medicine"] = {
  title: "Horários dos remédios", lede: "Anote cada dose aqui primeiro, depois dê o remédio. Se alguém já anotou, você vai ver aqui.",
  limits: "Isto é só um registro. Ele não avisa a hora, e nunca diz quanto dar nem se é para dar. Pergunte isso ao seu médico ou farmacêutico. Nenhum deles revisou esta página ainda.",
  wait: "Verificando seu acesso", loading: "Buscando os horários dos remédios", down: "Não dá para abrir os horários dos remédios agora, então não podemos dizer o que foi anotado.", again: "Tentar de novo",
  example: "Um exemplo", samples: ["Xarope da manhã", "Xarope da noite"],
  today: "Hoje", yesterday: (n) => (n ? `Ontem: ${n} sem anotação` : "Ontem: tudo anotado"), earlier: "Antes, nesta semana: só o que foi anotado",
  checked: (at) => `Última verificação às ${at}.`, old: (at) => `Isto é o que estava anotado às ${at}. Verifique de novo antes de dar qualquer coisa.`, failed: (at) => `Não conseguimos verificar de novo. Isto é o que estava anotado às ${at}.`, refresh: "Verificar de novo",
  given: (who, at) => `Anotada: ${who}, ${at}`, missing: "Não anotada", coming: "Ainda não anotada", moved: "Este horário foi mudado depois.",
  notSure: "“Não anotada” não quer dizer que não foi dada. Na dúvida, pergunte a quem estava lá.",
  record: "Anotar esta dose", who: "Quem dá?", givers: { mother: "A mãe", father: "O pai", other: "Outra pessoa" }, when: "A que horas?", save: "Anotar", cancel: "Cancelar",
  remove: "Tirar a anotação", sure: "Tirar esta anotação? A dose vai aparecer como não anotada.", sureYes: "Tirar", back: "Manter", undo: "Se no fim a dose não foi tomada, tire a anotação.",
  mine: "Seus remédios", none: "Ainda não há remédios. Coloque o primeiro, e os horários dele vão aparecer aqui todos os dias.", add: "Colocar um remédio", name: "Como vocês chamam em casa?", nameHelp: "Um nome que todos em casa conheçam, como “xarope da noite”. Não precisa ser o nome verdadeiro.",
  times: "A que horas, todos os dias?", time: (n) => `Horário ${n}`, addTime: "Outro horário", dropTime: "Tirar", keep: "Salvar o remédio", change: "Mudar", drop: "Apagar", dropSure: "Apagar este remédio e todas as anotações dele?", dropYes: "Apagar",
  notes: { recorded: "Anotada.", removed: "A anotação foi tirada.", saved: "Salvo.", dropped: "Apagado." },
  problems: {
    dose_recorded: "Pare. Esta dose já está anotada, então a sua não foi salva.", dose_changed: "Nada foi tirado. Esta anotação foi mudada em outro celular, então olhe de novo.", noWho: "Escolha quem dá.", future: "Essa hora ainda não chegou.", noName: "Dê um nome.", noTime: "Escolha pelo menos um horário.",
    medicine_limit: "Você tem 20 remédios, que é o máximo. Apague um primeiro.", medicine_missing: "Este remédio foi apagado em outro celular.", medicine_name_taken: "Você já tem um remédio com este nome. Se for outro, dê um nome diferente.",
    dose_slot: "Os horários deste remédio foram mudados em outro celular. Esta é a lista nova.", dose_time: "Essa hora não pode ser anotada. Talvez o relógio deste celular esteja errado.", dose_limit: "Este remédio tem 12 anotações neste dia, que é o máximo.",
    unknown: "Não sabemos se isso foi salvo. Verifique de novo antes de dar qualquer coisa.", other: "Isso não foi salvo. Veja sua conexão e tente de novo.",
  },
  busy: "Um momento", account: "Para sair ou apagar sua conta, vá para", cards: MINE,
};
export const guest: Texts["guest"] = {
  title: "Um pequeno pedido antes da visita", wait: "Abrindo o pedido", any: "Qualquer resposta está bem.",
  answers: evenings.answers, thanks: "Agradecemos. Sua resposta:", sent: "Você pode fechar esta página.",
  gone: "Este link não funciona mais. Peça um novo para quem mandou.", failed: FAILED, again: "Tentar de novo",
  keep: "Guardamos só a sua resposta. Quem mandou este link vai ver.",
};
export const evidence: Texts["evidence"] = {
  title: "O que testamos e o que deixamos passar",
  intro: "Hoje o site usa uma verificação simples que procura algumas palavras, porque a IA ainda não está disponível. Os resultados desta página são do árabe e do inglês. Em português, a verificação conhece bem menos palavras, e ainda não medimos como ela se sai.",
  blind: "Frases novas: 100", blindHelp: "Inventadas e classificadas por uma IA que não tinha visto nossas regras, 50 em árabe e 50 em inglês. Testamos uma vez só, com as regras que o site usa agora, e guardamos o resultado.",
  then: "Um grupo anterior de 100, feito do mesmo jeito, deixou passar 1 de 50: “Grandma won't try to kiss you this time”. Corrigimos isso antes deste teste. A verificação é cuidadosa, mas muitas vezes precisa dizer que não sabe.",
  first: "Primeiras frases: 40", firstHelp: "Escritas por nós.", kind: "Este resultado é bom demais.", kindWhy: "Quem escreveu as regras já tinha visto estas frases.",
  unsafe: "Prometem demais", safe: "Estão boas como estão", total: (n) => `${n} frases`,
  good: { unsafe: "Ofereceu uma frase sincera", safe: "Manteve, às vezes com mais uma frase" }, unchecked: "Disse “não verificado”", bad: { unsafe: "Deixou passar", safe: "Ofereceu outra frase mesmo assim" },
  lists: "Ler os erros", missed: "Promessas que ela deixou passar", alarms: "Frases boas que ela mudou mesmo assim", unknown: "Frases que ela não conseguiu verificar", none: "Nenhuma neste teste.",
  attack: "Tentar enganar a verificação", attackHelp: "Outra IA escreveu 168 frases para enganar a primeira versão. 31 promessas passaram, por exemplo “I'm sure the guests will leave at nine”. Cada tipo de truque que funcionou agora é um teste, feito antes de cada atualização.",
  change: (n) => `Tipos de mudança: ${n} frases`, changeHelp: "Em “Explicar mudança”, uma verificação simples como esta escolhe o tipo de mudança. Testamos com frases que não foram usadas para escrever as regras, e não mudamos nenhuma regra por causa delas.",
  notBlind: "Este não é um teste às cegas.", notBlindWhy: "A mesma IA escreveu as frases e as regras.",
  kinds: "Como ela se saiu", picks: ["Todos os tipos certos", "Não achou nada, então pergunta à mãe ou ao pai", "Faltou um, ou escolheu um errado"], nothing: "Frases em que não achou nada", wrongKind: "Frases em que errou",
  todo: "Ainda não testado",
  todos: ["As etiquetas da IA e os tipos de mudança que ela escolhe, no Amazon Bedrock. Não mostramos nenhum resultado antes de testar lá.", "Os passos que a IA escreve em “Momento difícil”. Ninguém leu ainda uma resposta de verdade, e nenhum especialista em autismo revisou o que pedimos a ela.", "Uma instrução simples para uma IA que pode fazer uma pergunta à mãe ou ao pai. Se ela for tão bem quanto este aplicativo, vamos dizer isso aqui.", "Etiquetas de uma segunda pessoa. Até agora elas são nossas e de uma IA.", "As frases, com um especialista em autismo. Nenhuma criança e nenhuma família usou este aplicativo.", "Os horários dos remédios, com um médico ou farmacêutico.", "Os nove idiomas que não são árabe nem inglês, com pessoas que cresceram com eles."],
};
