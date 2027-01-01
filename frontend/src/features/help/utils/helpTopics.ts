import { isActiveRoute } from "@/features/panel/utils/navigation";

export const HELP_TOPICS = [
  { id: "studentProfile", title: "Perfil do aluno", route: /^\/app\/alunos\/\d+$/ },
  { id: "trainingSheetDetail", title: "Ficha do aluno", route: /^\/app\/fichas\/\d+$/ },
  { id: "overview", title: "Visão geral", route: "/app" },
  { id: "students", title: "Alunos", route: "/app/alunos" },
  { id: "community", title: "Comunidade", route: "/app/comunidade" },
  { id: "chat", title: "Chat", route: "/app/chat" },
  { id: "trainingSheets", title: "Fichas de treino", route: "/app/fichas" },
  { id: "sheetTemplates", title: "Modelos de ficha", route: "/app/modelos-ficha" },
  { id: "exercises", title: "Exercícios", route: "/app/exercicios" },
  { id: "muscleGroups", title: "Grupos musculares", route: "/app/grupos-musculares" },
  { id: "equipmentTypes", title: "Tipos de equipamento", route: "/app/tipos-equipamento" },
  { id: "trainingDivisions", title: "Divisões de treino", route: "/app/divisoes-treino" },
  { id: "assessments", title: "Avaliações", route: "/app/avaliacoes" },
  { id: "measurementTypes", title: "Tipos de medida", route: "/app/tipos-medida" },
  { id: "monthlyFees", title: "Mensalidades", route: "/app/mensalidades" },
  { id: "expenses", title: "Despesas", route: "/app/despesas" },
  { id: "paymentTypes", title: "Formas de pagamento", route: "/app/formas-pagamento" },
  { id: "expenseTypes", title: "Tipos de despesa", route: "/app/tipos-despesa" },
  { id: "planTypes", title: "Tipos de plano", route: "/app/tipos-plano" },
  { id: "reports", title: "Relatórios", route: "/app/relatorios" },
  { id: "notifications", title: "Notificações", route: "/app/notificacoes" },
  { id: "users", title: "Usuários", route: "/app/usuarios" },
  { id: "roles", title: "Perfis", route: "/app/perfis" },
  { id: "landing", title: "Página institucional", route: "/app/pagina-institucional" },
  { id: "tablets", title: "Totem dos alunos", route: "/app/totens" },
  { id: "configurations", title: "Configurações", route: "/app/configuracoes" },
  { id: "profile", title: "Meu perfil", route: "/app/perfil" },
] as const satisfies readonly { id: string; title: string; route: string | RegExp }[];

export type HelpTopic = (typeof HELP_TOPICS)[number];
export type HelpTopicId = HelpTopic["id"];

export function getHelpTopic(pathname: string): HelpTopic | null {
  return HELP_TOPICS.find(({ route }) => (typeof route === "string" ? isActiveRoute(pathname, route) : route.test(pathname))) ?? null;
}
