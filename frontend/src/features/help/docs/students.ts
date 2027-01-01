export const studentsDoc = `# Alunos

Aqui ficam todos os alunos da academia. É daqui que você cadastra, encontra e abre o perfil de cada um.

## O que aparece na tela

No topo ficam os cartões de resumo. **Cada cartão também é um filtro**: toque para ver só aqueles alunos e toque de novo para limpar.

| Cartão | Quem aparece |
| --- | --- |
| **Ativos** | Alunos com acesso liberado. |
| **Presentes hoje** | Quem fez check-in hoje. |
| **Inativos** | Alunos com o acesso suspenso. |
| **Novos no mês** | Quem tem data de entrada neste mês. |
| **Aniversariantes** | Quem faz aniversário neste mês. |
| **Sem contato** | Quem está sem telefone e sem e-mail. |
| **Sem medidas** | Quem está sem peso ou sem altura. |
| **Sumidos** | Alunos ativos há 14 dias ou mais sem check-in. |

A **busca** procura por nome, código ou e-mail e funciona junto com o filtro. A lista carrega mais alunos conforme você rola a tela.

## Cadastrar um aluno

1. Toque em **Incluir**.
2. Preencha os campos com asterisco: **nome**, **código** e **e-mail**.
3. Complete o que souber agora. O resto pode ficar para depois.
4. Toque em **Salvar**.

### Dados do aluno

- **Código:** é com ele que o aluno entra no totem. Use **Gerar** para criar um número de 6 dígitos que ainda não existe. Não pode repetir.
- **Nascimento:** necessário para entrar no totem, junto com o código.
- **Ativo:** desligado, o aluno perde o acesso ao app e ao totem.

### Foto e contato de emergência

A foto pode ser escolhida do aparelho ou tirada pela câmera, em JPG, PNG ou WEBP de até 10 MB. O contato de emergência aparece no perfil com um botão para ligar.

### Acesso ao app

- **E-mail:** é o login do app do aluno. Não pode repetir.
- **Senha:** no cadastro, deixe em branco para o sistema criar uma senha temporária. Ela vai no e-mail de boas-vindas, com o código e o link do app.
- Na edição, senha em branco mantém a atual. Uma senha nova precisa de pelo menos 8 caracteres e desconecta o aluno dos aparelhos em que ele estava.

### Treino e medidas

Objetivo, data de entrada, peso e altura. Com peso e altura o perfil calcula o IMC.

## Abrir, editar e apagar

- **Detalhes** abre o perfil completo.
- **Editar**, **Apagar** e **Redefinir senha** ficam nas ações do cartão. No celular, toque nos três pontinhos.

### Redefinir a senha

1. Toque em **Redefinir senha**, o botão com a chave, no cartão ou no perfil do aluno.
2. Confira o e-mail e toque em **Redefinir e enviar**.
3. O aluno recebe uma senha temporária por e-mail e precisa entrar de novo no app. Ele pode trocá-la em **Perfil**.

Se o e-mail não puder ser enviado, a tela avisa e a senha atual continua valendo.

> **Atenção:** apagar não pode ser desfeito. Aluno com mensalidade pendente não pode ser apagado: receba ou cancele antes. Para quem só parou de treinar, prefira **editar e desligar Ativo**.

## O que o aluno acessa

- **App do aluno:** entra com e-mail e senha e vê treino, evolução, comunidade, chat e planos.
- **Totem:** entra com código e data de nascimento para fazer check-in e ver o treino.

## Se algo não aparecer para você

Os botões de incluir, editar e apagar dependem das permissões do seu **perfil**. Redefinir senha usa a permissão de editar, e o aluno precisa ter e-mail cadastrado. Se precisar de um deles, fale com quem administra o sistema.
`;
