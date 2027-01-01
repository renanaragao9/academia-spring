import {
  Activity,
  Banknote,
  BookCopy,
  ChartColumn,
  ClipboardList,
  CreditCard,
  Dumbbell,
  Globe,
  Layers,
  LayoutDashboard,
  ListChecks,
  MessageCircle,
  MessagesSquare,
  Package,
  Receipt,
  Settings,
  ShieldCheck,
  Smartphone,
  Tablet,
  Tag,
  UserCog,
  Users,
  Weight,
  Wrench,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  permission?: string;
  opensInNewTab?: boolean;
}

export interface NavGroup {
  label: string;
  items: readonly NavItem[];
}

export const CHAT_ROUTE = "/app/chat";

export const NAVIGATION_GROUPS: readonly NavGroup[] = [
  { label: "Geral", items: [{ label: "Visão geral", href: "/app", icon: LayoutDashboard }] },
  {
    label: "Pessoas",
    items: [
      { label: "Alunos", href: "/app/alunos", icon: Users, permission: "students.view" },
      { label: "Comunidade", href: "/app/comunidade", icon: MessagesSquare, permission: "community.view" },
      { label: "Chat", href: CHAT_ROUTE, icon: MessageCircle, permission: "chat.view" },
    ],
  },
  {
    label: "Treinos",
    items: [
      { label: "Fichas de treino", href: "/app/fichas", icon: ClipboardList, permission: "training-sheets.view" },
      { label: "Modelos de ficha", href: "/app/modelos-ficha", icon: BookCopy, permission: "training-sheets.view" },
      { label: "Exercícios", href: "/app/exercicios", icon: Dumbbell, permission: "exercises.view" },
      { label: "Grupos musculares", href: "/app/grupos-musculares", icon: Layers, permission: "muscle-groups.view" },
      { label: "Tipos de equipamento", href: "/app/tipos-equipamento", icon: Wrench, permission: "equipment-types.view" },
      { label: "Divisões de treino", href: "/app/divisoes-treino", icon: ListChecks, permission: "training-divisions.view" },
    ],
  },
  {
    label: "Avaliações",
    items: [
      { label: "Avaliações", href: "/app/avaliacoes", icon: Activity, permission: "assessments.view" },
      { label: "Tipos de medida", href: "/app/tipos-medida", icon: Weight, permission: "measurement-types.view" },
    ],
  },
  {
    label: "Financeiro",
    items: [
      { label: "Mensalidades", href: "/app/mensalidades", icon: Banknote, permission: "monthly-fees.view" },
      { label: "Despesas", href: "/app/despesas", icon: Receipt, permission: "expenses.view" },
      { label: "Formas de pagamento", href: "/app/formas-pagamento", icon: CreditCard, permission: "payment-types.view" },
      { label: "Tipos de despesa", href: "/app/tipos-despesa", icon: Tag, permission: "expense-types.view" },
      { label: "Tipos de plano", href: "/app/tipos-plano", icon: Package, permission: "plan-types.view" },
    ],
  },
  {
    label: "Administração",
    items: [
      { label: "Relatórios", href: "/app/relatorios", icon: ChartColumn, permission: "reports.view" },
      { label: "Usuários", href: "/app/usuarios", icon: UserCog, permission: "users.view" },
      { label: "Perfis", href: "/app/perfis", icon: ShieldCheck, permission: "roles.view" },
      { label: "Página institucional", href: "/app/pagina-institucional", icon: Globe, permission: "configurations.view" },
      { label: "Totem dos alunos", href: "/app/totens", icon: Tablet, permission: "configurations.view" },
      { label: "App do aluno", href: "/aluno/entrar", icon: Smartphone, permission: "configurations.view", opensInNewTab: true },
      { label: "Configurações", href: "/app/configuracoes", icon: Settings, permission: "configurations.view" },
    ],
  },
];
