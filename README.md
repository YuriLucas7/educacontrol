# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Autenticação

No desenvolvimento local, o modo padrão é `demo`: qualquer e-mail válido e senha com pelo menos 8 caracteres abre uma sessão apenas em memória. A tela informa que esse modo não verifica credenciais e não protege os dados. Use-o somente para demonstrar a navegação. O modo demo é desativado em builds de produção, independentemente das variáveis de ambiente.

Em produção, o padrão é `api`. O backend precisa implementar:

- `POST /api/auth/login`, recebendo `{ "email": "...", "password": "..." }` e retornando `{ "user": { "email": "...", "name": "..." } }`.
- `GET /api/auth/session`, retornando o usuário da sessão ou HTTP 401.
- `POST /api/auth/logout`, encerrando a sessão no servidor.

Configure `VITE_AUTH_MODE=api` e, se necessário, `VITE_AUTH_API_URL` com a origem da API antes de iniciar ou compilar. O backend ainda precisa validar credenciais e autorização em todas as rotas protegidas e gerenciar uma sessão em cookie `HttpOnly`, `Secure` e `SameSite`, com proteção CSRF, hash de senhas e limitação de tentativas. O bloqueio do React é apenas navegação da interface, nunca substitui a autorização no servidor. Os cadastros demonstrativos continuam separados no `localStorage` e não são enviados ao serviço de autenticação.

O protótipo de Notas e Faltas salva lançamentos no `localStorage`. O perfil da sessão pode fornecer `permissions: ["grades:approve", "grades:reopen"]` para exibir as ações de revisão e reabertura; como não existe API de lançamentos neste projeto, essas permissões e mudanças locais não são autorização segura nem trilha de auditoria confiável. Em produção, a API deve validar cada transição e reabertura no servidor e manter o histórico de revisão.

## Notas e situação acadêmica

A média aritmética usa notas numéricas registradas (rascunhos e pendentes incluídos) e exclui lançamentos devolvidos; o status de aprovação da coordenação permanece independente da situação acadêmica. Atividades podem ser marcadas como obrigatórias por turma, disciplina e período. Sem nota válida em qualquer avaliação obrigatória, a situação acadêmica continua `Em andamento`; com requisitos completos, a média determina `Aprovado` (7,0 ou mais) ou `Recuperação` (abaixo de 7,0).

Não há fórmula de recuperação definida no projeto. A nota recuperativa é persistida, mas não altera a média nem muda a situação de `Recuperação`; a instituição precisa definir a regra antes de calcular `Aprovado` ou `Reprovado` após recuperação.

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
