interface RegistryDoc {
  title: string;
  intro: string;
  fields: string[];
  extra?: string;
  usage: string;
  examples: string;
  deletion: string;
}

function registryDoc({ title, intro, fields, extra, usage, examples, deletion }: RegistryDoc): string {
  return `# ${title}

${intro}

## O que aparece na tela

- **Busca:** procura por nome ou descrição.
- **Incluir:** abre o cadastro de um item novo.
- **Lista:** os itens cadastrados, com a situação de cada um. No celular, as ações ficam nos três pontinhos.

## Cadastrar

1. Toque em **Incluir**.
2. Preencha os campos. Só os que têm asterisco são obrigatórios.
3. Toque em **Salvar**.

${fields.map((field) => `- ${field}`).join("\n")}

> **Dica:** ${examples}

## Onde é usado

${usage}
${extra ? `\n${extra}\n` : ""}
## Editar e apagar

Mudar o nome vale em todos os lugares onde o item já aparece. ${deletion} Apagar não pode ser desfeito.

## Se algo não aparecer para você

Incluir, editar e apagar dependem das permissões desta área no seu **perfil**. Fale com quem administra o sistema se precisar de alguma.
`;
}

const NAME = "**Nome:** como o item aparece nas listas e nos formulários.";
const DESCRIPTION = "**Descrição:** explicação opcional para a equipe.";
const ACTIVE = "**Ativo:** desligado, o item some das opções dos cadastros novos. Os registros que já o usam continuam como estão.";

export const muscleGroupsDoc = registryDoc({
  title: "Grupos musculares",
  intro: "São as partes do corpo trabalhadas em cada exercício.",
  fields: [NAME, DESCRIPTION, ACTIVE],
  examples: "Importar o catálogo em **Exercícios** já cria 14 grupos musculares.",
  usage: "No cadastro de **Exercícios**, onde o grupo é obrigatório, e no resumo de **séries por grupo muscular** de cada ficha.",
  deletion: "Grupo usado em exercícios não pode ser apagado.",
});

export const equipmentTypesDoc = registryDoc({
  title: "Tipos de equipamento",
  intro: "São os aparelhos e acessórios usados nos exercícios.",
  fields: [NAME, DESCRIPTION, ACTIVE],
  examples: "Importar o catálogo em **Exercícios** já cria 13 tipos de equipamento.",
  usage: "No cadastro de **Exercícios**, onde o equipamento é obrigatório.",
  deletion: "Equipamento usado em exercícios não pode ser apagado.",
});

export const trainingDivisionsDoc = registryDoc({
  title: "Divisões de treino",
  intro: "São os nomes dos treinos dentro de uma ficha.",
  fields: [NAME, DESCRIPTION, ACTIVE],
  examples: "Use nomes curtos e conhecidos, como Treino A, Treino B e Treino C. É assim que o aluno vê no app e no totem.",
  usage: "Ao montar **Fichas de treino** e **Modelos de ficha**. Cada divisão recebe os próprios exercícios.",
  deletion: "Divisão usada em fichas não pode ser apagada.",
});

export const measurementTypesDoc = registryDoc({
  title: "Tipos de medida",
  intro: "São as medidas que você registra nas avaliações.",
  fields: [NAME, DESCRIPTION, ACTIVE],
  examples: "Cadastre só o que a equipe mede de verdade, como Peso, Cintura e Braço direito. Evite duas opções para a mesma medida.",
  usage: "No cadastro de **Avaliações**. Cada tipo de medida vira um gráfico na **Evolução física** do perfil do aluno.",
  deletion: "Tipo usado em avaliações não pode ser apagado.",
});

export const paymentTypesDoc = registryDoc({
  title: "Formas de pagamento",
  intro: "São as maneiras como os alunos pagam a academia.",
  fields: [NAME, DESCRIPTION, ACTIVE],
  examples: "Comece pelas mais usadas, como Pix, Dinheiro, Cartão de crédito e Cartão de débito.",
  usage: "No lançamento de **Mensalidades**.",
  deletion: "Forma usada em mensalidades não pode ser apagada.",
});

export const expenseTypesDoc = registryDoc({
  title: "Tipos de despesa",
  intro: "São as categorias das contas da academia.",
  fields: [NAME, DESCRIPTION, ACTIVE],
  examples: "Use categorias amplas, como Aluguel, Energia, Manutenção e Salários. Os detalhes ficam na descrição de cada despesa.",
  usage: "No lançamento de **Despesas**. A busca daquela tela também procura pelo tipo.",
  deletion: "Tipo usado em despesas não pode ser apagado.",
});

export const planTypesDoc = registryDoc({
  title: "Tipos de plano",
  intro: "São os planos que a academia vende, com valor e duração.",
  fields: [
    NAME,
    DESCRIPTION,
    "**Valor:** preenche o valor da mensalidade.",
    "**Duração em dias:** calcula a data de fim da mensalidade. Um plano mensal costuma ter 30 dias.",
    "**Ativo:** desligado, o plano some das mensalidades novas e deixa de aparecer para os alunos e visitantes. As mensalidades que já o usam continuam como estão.",
  ],
  examples: "Escreva na descrição o que o plano inclui. Os alunos e visitantes leem esse texto.",
  usage: "No lançamento de **Mensalidades**. Os planos **ativos** também aparecem no totem, no app do aluno e na página institucional, onde você decide se mostra os valores.",
  extra:
    "Mudar o valor de um plano **não altera as mensalidades já lançadas**. O valor novo vale para as próximas que você incluir. Ao usar **Gerar próxima mensalidade**, o valor da anterior é mantido.",
  deletion: "Plano usado em mensalidades não pode ser apagado. Para parar de oferecer, desligue **Ativo**.",
});
