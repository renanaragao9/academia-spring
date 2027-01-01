import { Bell, ChartNoAxesColumn, Dumbbell, History, House, MessageCircle, MessagesSquare, Package, Receipt, UserRound } from "lucide-react";

const HOME = { href: "/aluno", label: "Início", icon: House };
const WORKOUT = { href: "/aluno/treino", label: "Treino", icon: Dumbbell };
const PROGRESS = { href: "/aluno/evolucao", label: "Evolução", icon: ChartNoAxesColumn };

const COMMUNITY = { href: "/aluno/comunidade", label: "Comunidade", icon: MessagesSquare };

export const SHORTCUT_ITEMS = [WORKOUT, HOME, COMMUNITY];

export const MENU_ITEMS = [
  HOME,
  WORKOUT,
  PROGRESS,
  { href: "/aluno/historico", label: "Fichas anteriores", icon: History },
  COMMUNITY,
  { href: "/aluno/chat", label: "Chat", icon: MessageCircle },
  { href: "/aluno/notificacoes", label: "Notificações", icon: Bell },
  { href: "/aluno/pagamentos", label: "Pagamentos", icon: Receipt },
  { href: "/aluno/planos", label: "Planos", icon: Package },
  { href: "/aluno/perfil", label: "Perfil", icon: UserRound },
];
