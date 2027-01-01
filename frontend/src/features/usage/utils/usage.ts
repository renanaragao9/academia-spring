import { NAVIGATION_GROUPS } from "@/features/panel/constants/navigation";
import { isActiveRoute } from "@/features/panel/utils/navigation";

const ICON_ACTIONS: Record<string, string> = {
  pencil: "Editar",
  "trash-2": "Apagar",
  eye: "Ver",
  "ellipsis-vertical": "Ações",
  "more-vertical": "Ações",
  plus: "Incluir",
  x: "Fechar",
  send: "Enviar",
  mic: "Gravar áudio",
  camera: "Tirar foto",
  search: "Buscar",
  "circle-dollar-sign": "Registrar pagamento",
  "calendar-plus": "Gerar próxima mensalidade",
  "maximize-2": "Ampliar",
  "minimize-2": "Recolher",
  "arrow-left": "Voltar",
  "panel-left": "Abrir menu",
  sun: "Trocar tema",
  moon: "Trocar tema",
};

export const normalizePath = (pathname: string) => pathname.replace(/\/\d+(?=\/|$)/g, "/:id").slice(0, 200);

export function clickLabel(text: string, iconClasses: string, explicit?: string): string | null {
  const clean = (explicit ?? text).replace(/\(\d+\)/g, "").replace(/\d+/g, "").replace(/\s+/g, " ").trim();
  if (clean) return clean.slice(0, 80);
  const icon = iconClasses.split(" ").map((name) => name.replace(/^lucide-/, "")).find((name) => name in ICON_ACTIONS);

  return icon ? ICON_ACTIONS[icon] : null;
}

export function screenName(path: string): string {
  const item = NAVIGATION_GROUPS.flatMap(({ items }) => items)
    .filter(({ href }) => isActiveRoute(path, href))
    .at(-1);
  if (!item) return path === "/app/perfil" ? "Meu perfil" : path === "/app/notificacoes" ? "Notificações" : path;
  const rest = path.slice(item.href.length);
  if (!rest) return item.label;
  if (rest.endsWith("/editar")) return `${item.label}: edição`;
  if (rest === "/novo" || rest === "/nova") return `${item.label}: inclusão`;

  return rest === "/:id" ? `${item.label}: detalhe` : `${item.label}: ${rest.slice(1)}`;
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;

  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}

const STUDENT_SCREENS: Record<string, string> = {
  "/aluno": "Início",
  "/aluno/treino": "Treino",
  "/aluno/evolucao": "Evolução",
  "/aluno/historico": "Fichas anteriores",
  "/aluno/notificacoes": "Notificações",
  "/aluno/pagamentos": "Pagamentos",
  "/aluno/planos": "Planos",
  "/aluno/perfil": "Perfil",
  "/aluno/chat": "Chat",
  "/aluno/comunidade": "Comunidade",
};

export const studentScreenName = (pathname: string) => STUDENT_SCREENS[pathname] ?? "Outra";

export const studentClickSelector = (screen: string) => (screen === "Chat" || screen === "Comunidade" ? "button[data-variant], a[data-variant]" : "button, a, [role=menuitem], [role=tab]");
