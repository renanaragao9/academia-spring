export const expensesDoc = `# Despesas

Controle as contas da academia: o que vence, o que está atrasado e o que já foi pago.

## O que aparece na tela

Os cartões do topo mostram os valores e **também filtram a lista**. Toque de novo para limpar.

| Cartão | O que mostra |
| --- | --- |
| **Atrasadas** | Pendentes com o vencimento já passado. |
| **Vencem em 7 dias** | Contas para pagar nos próximos dias. |
| **Pendentes** | Tudo o que ainda não foi pago. |
| **A pagar** | A soma do que está pendente. |
| **Pagas no mês** | Quantas foram pagas neste mês. |
| **Pago no mês** | Quanto saiu neste mês. |

A busca procura pela descrição ou pelo tipo.

## Lançar uma despesa

1. Toque em **Incluir**.
2. Escolha o **tipo** e a **natureza**: fixa, como aluguel, ou variável, como manutenção.
3. Escreva uma **descrição** que ajude a achar depois.
4. Informe o **valor** e o **vencimento**.
5. Toque em **Salvar**.

## Dar baixa em uma conta

1. Edite a despesa.
2. Mude a situação para **Paga**.
3. Confira a **data do pagamento** e o **valor pago**. Em branco, o sistema usa a data de hoje e o valor da despesa.
4. Salve.

> **Dica:** se pagou com juros ou desconto, informe o valor realmente pago. É ele que soma em **Pago no mês**.

## Cancelar ou apagar

Se a conta não vai mais ser paga, mude a situação para **Cancelada** e mantenha o histórico. Apagar não pode ser desfeito.

## Se algo não aparecer para você

Incluir, editar e apagar dependem das permissões de despesas do seu perfil. Se faltar uma categoria na lista, cadastre em **Tipos de despesa**.
`;
