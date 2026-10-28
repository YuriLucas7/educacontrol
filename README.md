# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Estrutura do código

- `src/components`: componentes reutilizáveis da interface.
- `src/components/layout`: componentes estruturais, como a barra lateral.
- `src/components/grades`: tabelas, filtros e formulários de notas.
- `src/components/students`: componentes relacionados aos alunos.
- `src/pages`: telas completas, como o login.
- `src/routes`: configuração da navegação disponível.
- `src/hooks`: hooks compartilhados, incluindo persistência local.
- `src/services`: comunicação com serviços externos.
- `src/utils`: regras e funções puras reutilizáveis.
- `src/config`: dados iniciais e configurações da aplicação.
- `src/styles.css`: único arquivo de estilos e responsividade do projeto.
- `public/icons.svg`: sprite com os ícones usados pela interface.
- `public/mocks`: dados públicos de demonstração em arquivos `.txt` com JSON válido e objeto raiz nomeado.

Os mocks são separados por domínio: alunos, atividades, notas e faltas, recuperações, notificações, turmas e usuários. Eles são públicos e servem apenas para desenvolvimento; não armazene credenciais ou dados reais nessa pasta.

## Autenticação

No desenvolvimento local, o modo padrão é `demo`. Há duas contas demonstrativas predefinidas no frontend:

| E-mail                    | Senha      | Cargo      |
| ------------------------- | ---------- | ---------- |
| `diretora@email.com.br`   | `12345678` | Diretora   |
| `professora@email.com.br` | `12345678` | Professora |

As credenciais dessas duas contas são verificadas localmente. A professora recebe acesso demonstrativo às turmas existentes no protótipo (7º C, 8º A, 8º B e 9º A). Outros e-mails válidos ainda podem abrir uma sessão genérica de demonstração. Como o projeto não contém backend, essas contas e permissões não são autenticação segura: os dados de acesso estão no código cliente e as restrições de cargo valem apenas na interface. Use o modo demo somente para demonstração; não use essas credenciais nem os dados locais em produção. As contas não são gravadas no `localStorage` e não são duplicadas a cada acesso.

O modo demo é desativado em builds de produção, independentemente das variáveis de ambiente. Em produção, o padrão é `api`. O backend precisa implementar:

- `POST /api/auth/login`, recebendo `{ "email": "...", "password": "..." }` e retornando `{ "user": { "email": "...", "name": "..." } }`.
- `GET /api/auth/session`, retornando o usuário da sessão ou HTTP 401.
- `POST /api/auth/logout`, encerrando a sessão no servidor.

Configure `VITE_AUTH_MODE=api` e, se necessário, `VITE_AUTH_API_URL` com a origem da API antes de iniciar ou compilar. O backend ainda precisa validar credenciais e autorização em todas as rotas protegidas e gerenciar uma sessão em cookie `HttpOnly`, `Secure` e `SameSite`, com proteção CSRF, hash de senhas e limitação de tentativas. O bloqueio do React é apenas navegação da interface, nunca substitui a autorização no servidor. Os cadastros demonstrativos continuam separados no `localStorage` e não são enviados ao serviço de autenticação.

Para as permissões por cargo, a resposta de sessão deve incluir `user.role` (ou `user.cargo`) com `Diretoria` ou `Professor`. Professores precisam receber também `user.classes` como uma lista dos nomes das turmas atribuídas (ou objetos com `className`, `name` ou `label`); sem turmas vinculadas, as ações de lançamento ficam indisponíveis. O filtro da interface não substitui a autorização da API: o backend deve verificar o cargo e a turma em cada operação.

O protótipo de Notas e Faltas salva lançamentos no `localStorage`. O perfil da sessão pode fornecer `permissions: ["grades:approve", "grades:reopen"]` para exibir as ações de revisão e reabertura; como não existe API de lançamentos neste projeto, essas permissões e mudanças locais não são autorização segura nem trilha de auditoria confiável. Em produção, a API deve validar cada transição e reabertura no servidor e manter o histórico de revisão.

## Perfil e notificações

O menu do usuário abre **Meu Perfil**, onde o nome exibido, sexo e data de nascimento podem ser atualizados. Esses dados ficam no `localStorage` deste navegador e são associados ao e-mail da conta; a edição local do nome não atualiza o cadastro no servidor de autenticação.

As notificações também são persistidas no `localStorage`. Elas são criadas por ações efetivas do sistema, como cadastro de aluno ou atividade, envio/revisão de notas e aprovação ou recusa de atividades. O ícone mostra a quantidade não lida, e a lista permite marcar notificações como lidas ou limpar o histórico local.

## Notas e situação acadêmica

A média aritmética usa notas numéricas registradas (rascunhos e pendentes incluídos) e exclui lançamentos devolvidos; o status de aprovação da coordenação permanece independente da situação acadêmica. Atividades podem ser marcadas como obrigatórias por turma, disciplina e período. Sem nota válida em qualquer avaliação obrigatória, a situação acadêmica continua `Em andamento`; com requisitos completos, a média determina `Aprovado` (7,0 ou mais) ou `Recuperação` (abaixo de 7,0).

Não há fórmula de recuperação definida no projeto. A nota recuperativa é persistida, mas não altera a média nem muda a situação de `Recuperação`; a instituição precisa definir a regra antes de calcular `Aprovado` ou `Reprovado` após recuperação.

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
