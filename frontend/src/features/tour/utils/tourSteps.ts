export interface TourStep {
  target: string;
  title: string;
  text: string;
}

const SHELL_STEPS: TourStep[] = [
  { target: "app-menu", title: "Menu do painel", text: "Todas as áreas que você pode acessar. No celular, este botão abre o menu. Os itens mudam conforme as suas permissões." },
  { target: "app-chat", title: "Atalho do chat", text: "Abre as conversas com os alunos de qualquer tela e mostra quantas mensagens faltam ler. Arraste para mudar de lugar." },
  { target: "app-help", title: "Ajuda e tour", text: "Ajuda abre o guia completo desta tela. Tour mostra de novo este passo a passo." },
];

const FORM_SAVE: TourStep = {
  target: "form-save",
  title: "Salvar",
  text: "Salvar grava e volta para a lista. Cancelar sai sem gravar. Se faltar algo, a tela mostra o campo que precisa de correção.",
};

const FORM_STEPS: TourStep[] = [
  { target: "form-fields", title: "Campos do cadastro", text: "Os campos com asterisco são obrigatórios. Os outros você pode deixar em branco e preencher depois." },
  FORM_SAVE,
];

const SHEET_WORKOUTS: TourStep = {
  target: "sheet-workouts",
  title: "Treinos",
  text: "Cada divisão (A, B, C...) tem seus exercícios, com séries, repetições, carga e descanso. Preencher sugeridos completa só o que estiver vazio.",
};

const catalogSteps = (list: string): TourStep[] => [
  { target: "list-toolbar", title: "Busca e inclusão", text: "Procure por nome ou descrição e use Incluir para cadastrar um item novo." },
  { target: "list-items", title: "Itens cadastrados", text: list },
];

const PAGE_STEPS: readonly { route: string | RegExp; steps: TourStep[] }[] = [
  {
    route: "/app",
    steps: [
      { target: "overview-onboarding", title: "Primeiros passos", text: "O que fazer para começar a usar o sistema. Cada passo é riscado sozinho quando você termina. Ocultar tira a lista da tela." },
      { target: "overview-shortcuts", title: "Atalhos", text: "Abrem direto os cadastros mais usados e o chat, com o total de mensagens que faltam ler." },
      { target: "overview-attention", title: "Precisa de atenção", text: "O que atrasou vem primeiro, depois o que vence em até 7 dias. Toque em um item para abrir a lista já filtrada." },
      { target: "overview-cards", title: "Números da academia", text: "O dinheiro do mês e o movimento dos alunos. Toque em um cartão para abrir a lista já filtrada." },
    ],
  },
  {
    route: "/app/alunos",
    steps: [
      { target: "list-stats", title: "Resumo e filtros", text: "Cada cartão é um filtro. Toque em Sumidos, por exemplo, para ver quem está há 14 dias ou mais sem vir. Toque de novo para limpar." },
      { target: "list-toolbar", title: "Busca e novo aluno", text: "Procure por nome, código ou e-mail e use Incluir para cadastrar um aluno." },
      { target: "list-items", title: "Alunos", text: "Detalhes abre o perfil completo, com fichas, mensalidades e avaliações. No celular, os três pontinhos editam ou apagam." },
    ],
  },
  {
    route: /^\/app\/alunos\/\d+$/,
    steps: [
      { target: "student-header", title: "Dados do aluno", text: "Contato, objetivo, idade, peso, altura e IMC. O botão do WhatsApp já abre a conversa com a mensagem pronta." },
      { target: "student-attendance", title: "Frequência", text: "Registre o check-in de hoje e veja as últimas presenças. Se foi engano, use Desfazer no mesmo dia." },
      { target: "student-emergency", title: "Contato de emergência", text: "Quem avisar se algo acontecer, com botão para ligar na hora." },
      { target: "student-health", title: "Restrições de saúde", text: "Lesões e cuidados do aluno. Só vê quem tem permissão, e o mesmo aviso aparece ao montar a ficha dele." },
      { target: "student-situation", title: "Financeiro e treino", text: "Mostra se há mensalidade atrasada e quando a ficha vence. A cor indica o que precisa de atenção." },
      { target: "student-tabs", title: "Histórico", text: "Fichas, mensalidades, avaliações e atividades de treino só deste aluno. O que você incluir por aqui já vem com o aluno escolhido." },
    ],
  },
  {
    route: "/app/comunidade",
    steps: [
      { target: "community-tabs", title: "Publicações e destaques", text: "No celular, alterne entre o mural e os destaques da academia." },
      { target: "community-compose", title: "Criar publicação", text: "Escreva um aviso ou novidade, com foto se quiser. Os alunos veem com o nome e a imagem da academia." },
      { target: "community-feed", title: "Mural", text: "Publicações dos alunos e da academia. Curta, comente e, se tiver permissão, apague o que não deve ficar no ar." },
      { target: "community-highlights", title: "Destaques", text: "Aniversariantes dos próximos 30 dias, tempo de academia, quem chegou há pouco e os últimos avisos." },
    ],
  },
  {
    route: "/app/chat",
    steps: [
      { target: "chat-list", title: "Conversas", text: "Busque, veja só as não lidas ou comece uma conversa nova no botão de mais. O menu de cada conversa fixa, silencia ou arquiva." },
      { target: "chat-thread", title: "Mensagens", text: "Responda com texto, fotos, arquivos, áudio ou GIF. O aluno vê as respostas com o nome da academia." },
    ],
  },
  {
    route: "/app/fichas",
    steps: [
      { target: "list-stats", title: "Resumo e filtros", text: "Veja as fichas que vencem em 7 dias e as vencidas. Toque em um cartão para filtrar e de novo para limpar." },
      { target: "list-toolbar", title: "Busca e nova ficha", text: "Procure por aluno ou nome da ficha e use Incluir para montar uma ficha nova." },
      { target: "list-drafts", title: "Rascunhos", text: "Fichas que você começou e não publicou. Continue de onde parou ou descarte. Só você vê os seus rascunhos." },
      { target: "list-items", title: "Fichas", text: "Abra uma ficha para ver os treinos completos. Pelas ações você edita ou apaga." },
    ],
  },
  {
    route: /^\/app\/fichas\/\d+$/,
    steps: [
      { target: "sheet-summary", title: "Resumo da ficha", text: "Período, prazo, quantidade de treinos e exercícios e as séries somadas por grupo muscular." },
      { target: "sheet-division", title: "Treinos", text: "Os exercícios de cada divisão, na ordem de execução. Toque na imagem para ver a demonstração." },
    ],
  },
  {
    route: /^\/app\/fichas\/(nova|\d+\/editar)$/,
    steps: [
      { target: "sheet-data", title: "Dados da ficha", text: "Aluno, nome e período. Só ficha ativa e dentro do período aparece para o aluno no app e no totem." },
      { target: "sheet-templates", title: "Modelos", text: "Importe um modelo pronto para ganhar tempo ou salve os treinos desta ficha como modelo para usar com outros alunos." },
      SHEET_WORKOUTS,
      { target: "form-save", title: "Publicar ou guardar", text: "Ao publicar ou salvar, o aluno passa a ver esta versão. Em uma ficha nova, o rascunho é guardado sozinho enquanto você monta." },
    ],
  },
  {
    route: "/app/modelos-ficha",
    steps: [
      { target: "list-toolbar", title: "Busca e novo modelo", text: "Procure pelo nome ou crie um modelo do zero. Também dá para salvar um modelo a partir de uma ficha." },
      { target: "list-items", title: "Modelos", text: "Quantos treinos e exercícios cada modelo tem. Mudar ou apagar um modelo não altera as fichas já criadas com ele." },
    ],
  },
  {
    route: /^\/app\/modelos-ficha\/(novo|\d+)$/,
    steps: [{ target: "template-data", title: "Nome do modelo", text: "Use um nome fácil de achar na hora de importar, como Iniciante ABC. Não pode repetir." }, SHEET_WORKOUTS, FORM_SAVE],
  },
  {
    route: "/app/exercicios",
    steps: [
      { target: "list-toolbar", title: "Busca, catálogo e inclusão", text: "Procure por nome ou grupo muscular, importe o catálogo pronto ou inclua um exercício seu." },
      { target: "list-items", title: "Exercícios", text: "Toque na imagem para ver a demonstração. Estes exercícios são os que aparecem ao montar fichas e modelos." },
    ],
  },
  { route: "/app/grupos-musculares", steps: catalogSteps("Cada exercício pertence a um grupo. Grupo usado em exercícios não pode ser apagado.") },
  { route: "/app/tipos-equipamento", steps: catalogSteps("Cada exercício usa um equipamento. Equipamento usado em exercícios não pode ser apagado.") },
  { route: "/app/divisoes-treino", steps: catalogSteps("São os nomes dos treinos dentro da ficha, como Treino A. Divisão usada em fichas não pode ser apagada.") },
  {
    route: "/app/avaliacoes",
    steps: [
      { target: "list-stats", title: "Resumo e filtros", text: "Veja quem precisa de reavaliação nos próximos 7 dias e quem está atrasado. Toque em um cartão para filtrar." },
      { target: "list-toolbar", title: "Busca e nova avaliação", text: "Procure por aluno ou nome da avaliação e use Incluir para registrar uma nova." },
      { target: "list-drafts", title: "Rascunhos", text: "Avaliações que você começou e não concluiu. Continue de onde parou ou descarte. Só você vê os seus rascunhos." },
      { target: "list-items", title: "Avaliações", text: "Edite para ver ou corrigir as medidas. A evolução do aluno aparece em gráficos no perfil dele." },
    ],
  },
  {
    route: /^\/app\/avaliacoes\/(nova|\d+\/editar)$/,
    steps: [
      { target: "assessment-data", title: "Dados da avaliação", text: "Aluno, nome e datas. A data de início entra no gráfico de evolução e a de fim serve como prazo para reavaliar." },
      { target: "assessment-measures", title: "Medidas", text: "Escolha a medida, o valor e a unidade. Use sempre a mesma unidade para o gráfico ficar contínuo." },
      {
        target: "form-save",
        title: "Concluir ou guardar",
        text: "Ao concluir ou salvar, as medidas vão para o perfil do aluno. Em uma avaliação nova, o rascunho é guardado sozinho enquanto você mede.",
      },
    ],
  },
  { route: "/app/tipos-medida", steps: catalogSteps("São as opções de medida das avaliações, como Peso ou Cintura. Tipo usado em avaliações não pode ser apagado.") },
  {
    route: "/app/mensalidades",
    steps: [
      { target: "list-stats", title: "Resumo e filtros", text: "Atrasadas, a vencer, a receber e o que entrou no mês. Toque em um cartão para filtrar e de novo para limpar." },
      { target: "list-toolbar", title: "Busca e nova mensalidade", text: "Procure pelo aluno e use Incluir para lançar uma cobrança." },
      { target: "list-items", title: "Mensalidades", text: "Registre o pagamento com um toque, gere a próxima mensalidade com o mesmo plano, edite ou apague." },
    ],
  },
  {
    route: "/app/despesas",
    steps: [
      { target: "list-stats", title: "Resumo e filtros", text: "Contas atrasadas, a vencer, a pagar e o que foi pago no mês. Toque em um cartão para filtrar." },
      { target: "list-toolbar", title: "Busca e nova despesa", text: "Procure por descrição ou tipo e use Incluir para lançar uma conta." },
      { target: "list-items", title: "Despesas", text: "Para dar baixa, edite a despesa e mude a situação para Paga." },
    ],
  },
  { route: "/app/formas-pagamento", steps: catalogSteps("São as opções do lançamento de mensalidade, como Pix ou dinheiro. Forma já usada não pode ser apagada.") },
  { route: "/app/tipos-despesa", steps: catalogSteps("Separam as despesas por categoria, como Aluguel ou Energia. Tipo já usado não pode ser apagado.") },
  { route: "/app/tipos-plano", steps: catalogSteps("O valor e a duração preenchem a mensalidade. Os planos ativos aparecem no totem, no app do aluno e na página institucional.") },
  {
    route: "/app/usuarios",
    steps: [
      { target: "list-stats", title: "Resumo e filtros", text: "Veja quem está sem perfil, quem nunca entrou e quem usou o sistema na semana. Toque em um cartão para filtrar." },
      { target: "list-toolbar", title: "Busca e novo usuário", text: "Procure por nome ou e-mail e use Incluir para dar acesso a alguém da equipe." },
      { target: "list-items", title: "Equipe", text: "Perfil e último acesso de cada pessoa. Para suspender alguém, edite e desligue Ativo em vez de apagar." },
    ],
  },
  {
    route: "/app/perfis",
    steps: [
      { target: "list-toolbar", title: "Busca e novo perfil", text: "Procure por nome ou descrição e use Incluir para criar um perfil, como Instrutor ou Recepção." },
      { target: "list-items", title: "Perfis", text: "Quantas permissões cada perfil tem. Mudar um perfil vale para todos os usuários que usam ele." },
    ],
  },
  {
    route: /^\/app\/perfis\/(novo|\d+\/editar)$/,
    steps: [{ target: "form-fields", title: "Dados e permissões", text: "Dê um nome e marque o que o perfil pode ver, criar, editar e apagar em cada área. Tudo marca a linha inteira." }, FORM_SAVE],
  },
  {
    route: "/app/pagina-institucional",
    steps: [
      { target: "landing-tabs", title: "Partes da página", text: "Abertura, seções, aparência e publicação. O link da página e a chave para deixar no ar ficam em Publicação." },
      { target: "landing-save", title: "Situação e salvar", text: "Mostra se a página está no ar e se há mudanças não salvas. Nada muda para o visitante até você salvar." },
      { target: "landing-preview", title: "Prévia", text: "Mostra o resultado enquanto você edita. Alterne entre computador e celular." },
    ],
  },
  {
    route: "/app/relatorios",
    steps: [
      { target: "report-filters", title: "Período e usuário", text: "Escolha o intervalo e, se quiser, uma pessoa. Todos os números da tela seguem este filtro." },
      { target: "report-content", title: "Relatórios", text: "Na aba Sistema, o uso das telas pela equipe. Na aba Aluno, a frequência, os mais assíduos e os sumidos." },
    ],
  },
  {
    route: "/app/notificacoes",
    steps: [
      { target: "notifications-list", title: "Notificações", text: "Veja as não lidas ou todas, toque para abrir o assunto e marque como lidas." },
    ],
  },
  {
    route: "/app/totens",
    steps: [
      { target: "tablet-activate", title: "Ativar este aparelho", text: "Abra esta tela no próprio totem e ative. Deixe ligada a opção de sair da conta para ninguém abrir o painel por ele." },
      { target: "tablet-list", title: "Aparelhos ativos", text: "Último uso de cada totem. Desative o que foi perdido ou trocado: os alunos deixam de entrar por ele na hora." },
    ],
  },
  {
    route: "/app/configuracoes",
    steps: [
      { target: "config-photo", title: "Imagem da academia", text: "Aparece no topo do painel e identifica a academia para os alunos." },
      { target: "config-company", title: "Dados da academia", text: "Nome, horário e descrição. Estes dados alimentam a página institucional, o totem e o app do aluno." },
      { target: "config-contact", title: "Contato", text: "Telefones e WhatsApp, sempre com DDD. O público usa estes números para falar com a academia." },
      { target: "config-address", title: "Endereço", text: "O CEP preenche rua, bairro e cidade. A cidade também define o clima mostrado no topo do painel." },
      { target: "config-online", title: "Presença online e cor", text: "Site, redes sociais e a cor principal, usada nos botões e destaques do sistema." },
    ],
  },
  {
    route: "/app/perfil",
    steps: [
      { target: "profile-summary", title: "Sua conta", text: "Sua foto, a academia, o seu perfil de acesso e quando você entrou pela última vez." },
      { target: "profile-data", title: "Meus dados", text: "Altere nome e telefone. O e-mail é usado para entrar e só o administrador troca." },
      { target: "profile-password", title: "Trocar senha", text: "Informe a senha atual e a nova. Ao trocar, os outros aparelhos são desconectados." },
    ],
  },
  { route: /^\/app\/[a-z-]+\/(novo|nova|\d+\/editar)$/, steps: FORM_STEPS },
];

export function stepsFor(pathname: string): TourStep[] {
  const page = PAGE_STEPS.find(({ route }) => (typeof route === "string" ? route === pathname : route.test(pathname)));

  return page ? [...page.steps, ...SHELL_STEPS] : [];
}

export function visibleSteps(steps: readonly TourStep[], isVisible: (target: string) => boolean): TourStep[] {
  return steps.filter(({ target }) => isVisible(target));
}

export const CARD_WIDTH = 320;
export const CARD_HEIGHT = 220;

const GAP = 12;
const MARGIN = 16;

export function cardPosition(box: { top: number; bottom: number; left: number } | null, viewport: { width: number; height: number }, cardHeight = CARD_HEIGHT): { top: number; left: number } {
  const width = Math.min(CARD_WIDTH, viewport.width - MARGIN * 2);

  if (!box) return { top: Math.max(MARGIN, (viewport.height - cardHeight) / 2), left: (viewport.width - width) / 2 };

  const left = Math.max(MARGIN, Math.min(box.left, viewport.width - width - MARGIN));
  const below = box.bottom + GAP;
  const above = box.top - GAP - cardHeight;
  const lowest = viewport.height - cardHeight - MARGIN;
  const top = below <= lowest ? below : above >= MARGIN ? above : lowest;

  return { top: Math.max(MARGIN, top), left };
}
