export const monthlyFeesDoc = `# Mensalidades

Controle o que cada aluno precisa pagar, o que já pagou e o que está atrasado.

## O que aparece na tela

Os cartões do topo mostram os valores e **também filtram a lista**. Toque de novo para limpar.

| Cartão | O que mostra |
| --- | --- |
| **Atrasadas** | Pendentes com o vencimento já passado. |
| **Vencem em 7 dias** | Pendentes que vencem nos próximos dias. |
| **Pendentes** | Tudo o que ainda não foi pago. |
| **A receber** | A soma do que está pendente, incluindo as atrasadas. |
| **Pagas no mês** | Quantas foram pagas neste mês. |
| **Recebido no mês** | Quanto entrou neste mês. |

A busca procura pelo aluno.

## Lançar uma mensalidade

1. Toque em **Incluir**.
2. Escolha o **aluno** e o **plano**. O plano preenche o valor e a data de fim.
3. Confira o **início** e o **vencimento**. Vencimento em branco usa a data de início.
4. Se houver, informe o **desconto**. Ele não pode passar do valor.
5. Toque em **Salvar**.

> **Atenção:** o aluno não pode ter duas mensalidades do mesmo plano no mesmo período. As canceladas não contam.

## Receber um pagamento

Use **Registrar pagamento** nas ações da lista. Com um toque, a mensalidade fica paga com a data de hoje e o valor já com desconto.

Para informar outra data, outra forma de pagamento ou outro valor, **edite** a mensalidade e mude a situação para **Paga**. Se o aluno pagou menos porque você deu um abatimento, lance a diferença em **Desconto**: o valor pago não pode ser menor que o devido.

## Gerar a próxima

**Gerar próxima mensalidade** cria uma nova a partir da data de fim da atual, com o mesmo plano, valor e desconto, já como pendente.

> **Dica:** registre o pagamento e gere a próxima na mesma hora. Assim nenhum aluno fica sem cobrança.

## Situações

- **Pendente:** ainda não foi paga. Depois do vencimento aparece como atrasada.
- **Paga:** recebida. Guarda a data e o valor.
- **Cancelada:** não será cobrada e não pode ser paga.

## Cobrar quem está atrasado

Abra o perfil do aluno e toque em **Cobrar** para abrir o WhatsApp com a mensagem pronta. No totem, o aluno com plano vencido vê um aviso para falar com a recepção.

## Cancelar ou apagar

Prefira **cancelar**, porque o histórico continua guardado. Apagar não pode ser desfeito.

## Se algo não aparecer para você

Incluir, editar, receber e apagar dependem das permissões de mensalidades do seu perfil. Planos e formas de pagamento são cadastrados em **Tipos de plano** e **Formas de pagamento**.
`;
