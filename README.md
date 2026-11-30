# EduNexa

Frontend do sistema acadêmico EduNexa, utilizado pela Una, unidade Bom Despacho, e desenvolvido com React e Vite.

## Execução com a API

O frontend sempre usa o backend e o PostgreSQL. Para desenvolver localmente, crie `.env.local`:

```env
VITE_AUTH_API_URL=http://localhost:5081
```

No modo `api`, todas as áreas usam o backend:

- autenticação e perfil;
- turmas e alunos;
- atividades e aprovação;
- notas, faltas e recuperação;
- notificações.

## Execução

```powershell
npm install
npm run dev
```

O frontend fica disponível em `http://localhost:5173`.

## Contas demonstrativas

Quando o seed de desenvolvimento do backend estiver habilitado:

| Perfil     | E-mail                    | Senha      |
| ---------- | ------------------------- | ---------- |
| Direção    | `diretora@email.com.br`   | `12345678` |
| Professora | `professora@email.com.br` | `12345678` |

Essas credenciais são somente para desenvolvimento.

## Validação

```powershell
npm run format:check
npm run lint
npm run build
```

## Estrutura

- `src/components`: componentes reutilizáveis.
- `src/hooks`: estado e operações das telas.
- `src/services`: autenticação e comunicação com a API.
- `src/pages`: páginas do sistema.
- `src/utils`: funções puras e formatação.
- `src/styles.css`: estilos e responsividade.
- `public/mocks`: exemplos de dados para consulta e desenvolvimento; não são usados para validar ou persistir o sistema.

## Regras acadêmicas

A média aritmética considera os lançamentos válidos e ignora os devolvidos. Atividades obrigatórias sem lançamento mantêm a situação como `Em andamento`. Média igual ou superior a 7 resulta em `Aprovado`; abaixo de 7 resulta em `Recuperação`.

A nota de recuperação é armazenada, mas ainda não altera automaticamente a situação final, pois a fórmula institucional não foi definida.
