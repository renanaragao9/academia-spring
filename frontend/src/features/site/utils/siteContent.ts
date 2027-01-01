import {
  Activity,
  Banknote,
  Bell,
  BookCopy,
  ChartColumn,
  ClipboardList,
  Dumbbell,
  Footprints,
  Globe,
  LayoutDashboard,
  MessageCircle,
  MessagesSquare,
  MonitorSmartphone,
  Package,
  Receipt,
  ShieldCheck,
  Tablet,
  Users,
} from "lucide-react";

import type { SiteComparison, SiteFaq, SitePoint, SiteShowcase, SiteStep } from "@/features/site/types/siteTypes";
import { whatsappUrl } from "@/features/student/utils/studentInsights";
import { APP_NAME } from "@/lib/appName";
import { SUPPORT_EMAIL, SUPPORT_MESSAGE, SUPPORT_WHATSAPP } from "@/lib/contact";

export const REGISTER_HREF = "/cadastro";
export const ENTER_HREF = "/entrar";
export const STUDENT_HREF = "/aluno/entrar";
export const WHATSAPP_HREF = whatsappUrl(SUPPORT_WHATSAPP, SUPPORT_MESSAGE) ?? "";
export const EMAIL_HREF = `mailto:${SUPPORT_EMAIL}`;

export const SITE_TITLE = `${APP_NAME} | Sistema para academia com app e totem`;

export const SITE_LINKS = [
  { label: "Recursos", href: "#recursos" },
  { label: "Totem", href: "#totem" },
  { label: "Como começar", href: "#como-comecar" },
  { label: "Perguntas", href: "#perguntas" },
  { label: "Contato", href: "#contato" },
] as const;

export const HERO = {
  heading: "Sistema para academia que tira a ficha do papel e a mensalidade da planilha",
  lead: "Alunos, fichas de treino, avaliações e mensalidades em um painel só. O aluno acompanha tudo pelo app ou pelo totem da academia.",
  bullets: ["Ficha de treino com imagem e animação de cada exercício", "Mensalidades atrasadas e a vencer sempre à vista", "Check-in do aluno pelo celular ou pelo totem"],
} as const;

export const HIGHLIGHTS: SitePoint[] = [
  { title: "Nada para instalar", description: "Funciona no navegador do computador, do tablet e do celular.", icon: MonitorSmartphone },
  { title: "99 exercícios prontos", description: "Com imagem e animação, para importar quando quiser.", icon: Dumbbell },
  { title: "Totem no seu tablet", description: "Use o tablet ou o computador que você já tem.", icon: Tablet },
  { title: "Acesso por perfil", description: "Cada pessoa da equipe vê só o que precisa.", icon: ShieldCheck },
];

export const ADVANTAGES: SitePoint[] = [
  { title: "O dia começa com a lista do que fazer", description: "Mensalidade atrasada, ficha vencendo e avaliação fora do prazo aparecem na primeira tela.", icon: Bell },
  { title: "Você percebe quem sumiu", description: "Alunos ativos há 14 dias ou mais sem check-in ficam em uma lista, a tempo de chamar de volta.", icon: Footprints },
  { title: "Conversa direta com o aluno", description: "Chat com foto, áudio e arquivo. A resposta chega com o nome da academia.", icon: MessageCircle },
  { title: "Um mural só da academia", description: "Alunos e equipe publicam, curtem e comentam. Aniversariantes e novos alunos ganham destaque.", icon: MessagesSquare },
  { title: "Página própria na internet", description: "Fotos, planos, horário e contato em um site da academia que você mesmo edita e publica.", icon: Globe },
  { title: "Sabe quando a academia enche", description: "Check-ins por dia, dia da semana e horário, com os alunos mais assíduos do período.", icon: ChartColumn },
];

export const COMPARISON: SiteComparison[] = [
  { topic: "Ficha", before: "Papel que some ou PDF perdido na conversa", after: "No celular e no totem, atualizada assim que o professor salva" },
  { topic: "Mensalidade", before: "Planilha conferida no fim do mês", after: "Atrasadas, a vencer e recebidas separadas todos os dias" },
  { topic: "Cobrança", before: "Escrever a mesma mensagem para cada aluno", after: "Um botão abre o WhatsApp com a mensagem pronta" },
  { topic: "Presença", before: "Ninguém sabe quem veio na semana", after: "Check-in do aluno, com histórico e frequência" },
  { topic: "Avaliação", before: "Medidas anotadas em folhas separadas", after: "Um gráfico para cada medida, da primeira à última avaliação" },
  { topic: "Divulgação", before: "Depender só de indicação e rede social", after: "Página da academia com planos, fotos e contato" },
];

export const SHOWCASE: SiteShowcase[] = [
  {
    key: "sheets",
    eyebrow: "Fichas de treino",
    title: "Monte a ficha uma vez e aproveite com outros alunos",
    description: "Separe os treinos por divisão, escolha os exercícios e publique. Um bom treino vira modelo e serve de ponto de partida para o próximo aluno.",
    bullets: ["Séries, repetições, carga, descanso e recado em cada exercício", "Modelos prontos para importar e ajustar", "Rascunho salvo sozinho enquanto você monta", "Aviso das fichas que vencem em 7 dias"],
  },
  {
    key: "app",
    eyebrow: "App do aluno",
    title: "O aluno abre o celular e sabe o que fazer",
    description: "Cada exercício mostra a execução, a carga e o descanso. O aluno marca a série, o tempo de descanso começa a contar e o treino segue.",
    bullets: ["Execução com imagem e animação", "Contagem do descanso entre as séries", "Evolução, mensalidades, planos, mural e chat", "Abre no navegador, sem baixar em loja de aplicativos"],
  },
  {
    key: "tablet",
    id: "totem",
    eyebrow: "Totem de autoatendimento",
    title: "Totem para academia no tablet que você já tem",
    description: "Deixe um tablet ou computador na entrada. O aluno digita o código e a data de nascimento, faz o check-in e vê o treino do dia, mesmo sem o celular.",
    bullets: ["Check-in, treino, evolução e plano na mesma tela", "Visitante conhece os planos e o horário de funcionamento", "Volta ao início depois de 90 segundos sem uso", "Você desativa o aparelho pelo painel quando quiser"],
  },
  {
    key: "fees",
    eyebrow: "Mensalidades e despesas",
    title: "Saiba quem pagou, quem atrasou e quanto falta receber",
    description: "Lance a mensalidade a partir do plano do aluno e registre o pagamento em um toque. As despesas ficam no mesmo painel.",
    bullets: ["Atrasadas, vencendo em 7 dias e recebidas no mês", "Próxima mensalidade gerada com o mesmo plano e valor", "Cobrança pelo WhatsApp com a mensagem pronta", "Despesas por categoria, pagas e pendentes"],
  },
  {
    key: "progress",
    eyebrow: "Avaliação física",
    title: "Mostre ao aluno quanto ele já evoluiu",
    description: "Registre as medidas em cada avaliação e deixe o gráfico contar a história. Resultado visível é um bom motivo para continuar treinando.",
    bullets: ["Um gráfico para cada medida", "Tipos de medida definidos pela academia", "Data para reavaliar, com aviso quando o prazo chega", "Últimas avaliações visíveis no app e no totem"],
  },
];

export const MODULES: SitePoint[] = [
  { title: "Visão geral", description: "Pendências, financeiro e presenças do dia.", icon: LayoutDashboard },
  { title: "Alunos", description: "Cadastro, foto, histórico e contato de emergência.", icon: Users },
  { title: "Fichas de treino", description: "Treinos por divisão, com prazo e rascunho.", icon: ClipboardList },
  { title: "Modelos de ficha", description: "Treinos prontos para reaproveitar.", icon: BookCopy },
  { title: "Exercícios", description: "Lista pronta ou os seus, com imagem e GIF.", icon: Dumbbell },
  { title: "Avaliações", description: "Medidas, prazos e gráficos de evolução.", icon: Activity },
  { title: "Mensalidades", description: "Lançamento, desconto, pagamento e atraso.", icon: Banknote },
  { title: "Despesas", description: "Contas a pagar por categoria.", icon: Receipt },
  { title: "Planos", description: "Valor e duração, visíveis para os alunos.", icon: Package },
  { title: "Chat", description: "Conversa com cada aluno, com anexos e áudio.", icon: MessageCircle },
  { title: "Comunidade", description: "Mural com fotos, curtidas e comentários.", icon: MessagesSquare },
  { title: "Notificações", description: "Avisos do que precisa de atenção.", icon: Bell },
  { title: "Relatórios", description: "Movimento, frequência e uso do sistema.", icon: ChartColumn },
  { title: "Usuários e perfis", description: "Permissões para cada função da equipe.", icon: ShieldCheck },
  { title: "Página da academia", description: "Site com planos, fotos e contato.", icon: Globe },
  { title: "Totem", description: "Check-in e treino na entrada.", icon: Tablet },
];

export const STEPS: SiteStep[] = [
  { title: "Crie a conta da academia", description: "Informe seu nome, o nome da academia, e-mail e senha. O painel abre na mesma hora." },
  { title: "Siga os primeiros passos", description: "Uma lista guia você pelos dados da academia, planos e exercícios, e risca o que já foi feito." },
  { title: "Chame os alunos", description: "Cada aluno cadastrado recebe por e-mail o código, a senha temporária e o link do app." },
];

export const FAQ: SiteFaq[] = [
  { question: `O que é o ${APP_NAME}?`, answer: `É um sistema para academia que reúne cadastro de alunos, ficha de treino, avaliação física, mensalidades e despesas. Inclui o app do aluno, o totem de check-in e uma página da academia na internet.` },
  { question: "Preciso instalar algum programa?", answer: "Não. O sistema abre no navegador do computador, do tablet ou do celular. Basta ter internet." },
  { question: "O aluno precisa baixar um aplicativo?", answer: "Não. O app do aluno abre no navegador do celular, com e-mail e senha. Ele não precisa passar por loja de aplicativos." },
  { question: "Preciso comprar um totem para a academia?", answer: "Não. Qualquer tablet ou computador com navegador e internet vira totem. Você ativa o aparelho pelo painel e deixa na entrada." },
  { question: "O sistema funciona com catraca?", answer: "Hoje não há integração com catraca. A presença é registrada pelo check-in que o aluno faz no totem ou no app." },
  { question: "A mensalidade é cobrada pelo sistema?", answer: "Não há cobrança online. O aluno paga direto para a academia, do jeito que já paga hoje, e você registra o pagamento no painel. O sistema mostra o que venceu e abre o WhatsApp com a mensagem de cobrança." },
  { question: "Preciso cadastrar todos os exercícios do zero?", answer: "Não. Há uma lista pronta com 99 exercícios, com imagem e animação. Você importa os que quiser e pode cadastrar os seus." },
  { question: "Consigo controlar o que cada funcionário vê?", answer: "Sim. Cada usuário tem um perfil, e cada perfil tem permissões separadas para ver, incluir, editar e apagar." },
  { question: "Serve para academia pequena ou estúdio?", answer: "Sim. Você usa só as áreas de que precisa e cadastra os próprios planos, exercícios, divisões de treino e tipos de medida." },
];

export const FINAL = {
  heading: "A próxima ficha já pode sair por aqui",
  text: "Crie a conta da academia e siga os primeiros passos no painel.",
} as const;
