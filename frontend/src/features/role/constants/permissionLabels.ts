export const ACTIONS = ["view", "create", "update", "delete"] as const;

export const ACTION_LABELS: Record<(typeof ACTIONS)[number], string> = {
  view: "Ver",
  create: "Criar",
  update: "Editar",
  delete: "Apagar",
};

export const RESOURCE_LABELS: Record<string, string> = {
  students: "Alunos",
  "check-ins": "Check-ins",
  "student-health": "Saúde do aluno",
  community: "Comunidade",
  chat: "Chat com alunos",
  reports: "Relatórios",
  users: "Usuários",
  roles: "Perfis",
  permissions: "Permissões",
  configurations: "Configurações",
  expenses: "Despesas",
  "expense-types": "Tipos de despesa",
  "equipment-types": "Tipos de equipamento",
  exercises: "Exercícios",
  "measurement-types": "Tipos de medida",
  "monthly-fees": "Mensalidades",
  "muscle-groups": "Grupos musculares",
  "payment-types": "Formas de pagamento",
  "plan-types": "Tipos de plano",
  "training-sheets": "Fichas de treino",
  "training-sheet-divisions": "Divisões da ficha",
  "training-divisions": "Divisões de treino",
  "training-exercises": "Exercícios da ficha",
  assessments: "Avaliações",
  "assessment-items": "Itens da avaliação",
};
