# QA + DevOps Pipeline

API REST de gerenciamento de tarefas, com persistência em memória e testes de integração de API usando Playwright.

## Tecnologias

- Node.js e JavaScript
- Express 5
- Playwright Test (`APIRequestContext`)
- Git e GitHub

## Pré-requisitos

- Node.js 20 ou superior
- npm

## Instalação

```bash
npm install
```

## Executar a aplicação

```bash
npm start
```

A API fica disponível em `http://localhost:3000`. Para usar outra porta, defina a variável de ambiente `PORT`.

## Executar os testes

```bash
npm test
```

O Playwright inicia a API automaticamente durante os testes. Também é possível executar em modo interativo com `npx playwright test --ui`.

## CI e deploy contínuo

O workflow `.github/workflows/ci.yml` executa `npm ci` e `npm test` em cada `push` e `pull_request`, usando Node.js 22. Em um `push` para `main`, após os testes passarem, ele também solicita o deploy no Render. Pull requests executam somente os testes.

### Configurar o Render

1. No Render, crie um **Web Service** conectado a este repositório e selecione a branch `main`.
2. Configure o comando de build como `npm ci` e o comando de início como `npm start`.
3. Defina o health check path como `/health` e desative o deploy automático do Render, para que a publicação seja disparada pelo workflow depois dos testes.
4. Nas configurações do serviço no Render, crie um **Deploy Hook**.
5. No GitHub, abra **Settings > Secrets and variables > Actions > New repository secret** e salve a URL do hook como `RENDER_DEPLOY_HOOK_URL`.

Depois disso, cada `push` em `main` que passe nos testes solicita um novo deploy. O passo verde do workflow confirma que o Render aceitou a solicitação; acompanhe o término e o estado final do deploy no painel do Render. O endpoint `GET /health` retorna `{"status":"ok"}` e é usado pelo health check do serviço.

### API publicada

A API está disponível em: https://qa-devops-pipeline.onrender.com

- Health check: https://qa-devops-pipeline.onrender.com/health
- Listar tarefas: https://qa-devops-pipeline.onrender.com/api/tasks

No plano gratuito do Render, o serviço pode entrar em modo de espera após um período sem acessos. A primeira requisição depois disso pode demorar enquanto a aplicação inicia.

## Endpoints

Todas as respostas de sucesso com conteúdo usam o formato `{ "data": ... }`. Erros usam `{ "error": { "message": "..." } }`.

| Método | Endpoint | Descrição | Sucesso |
| --- | --- | --- | --- |
| `POST` | `/api/tasks` | Cadastra uma tarefa | `201 Created` |
| `GET` | `/api/tasks` | Lista todas as tarefas | `200 OK` |
| `GET` | `/api/tasks/:id` | Consulta uma tarefa | `200 OK` |
| `PATCH` | `/api/tasks/:id` | Atualiza parcialmente uma tarefa | `200 OK` |
| `DELETE` | `/api/tasks/:id` | Exclui uma tarefa | `204 No Content` |

Os campos `title` e `description` são obrigatórios ao cadastrar. `title` deve conter texto não vazio; `description` deve ser uma string. `status` é opcional no cadastro (padrão `pending`) e aceita `pending`, `in_progress` ou `completed`. Atualizações aceitam um ou mais desses campos.

## Exemplos

Cadastrar:

```bash
curl -X POST http://localhost:3000/api/tasks ^
  -H "Content-Type: application/json" ^
  -d "{\"title\":\"Preparar release\",\"description\":\"Revisar checklist\",\"status\":\"pending\"}"
```

Resposta (`201`):

```json
{
  "data": {
    "id": "uuid-gerado",
    "title": "Preparar release",
    "description": "Revisar checklist",
    "status": "pending"
  }
}
```

Listar:

```bash
curl http://localhost:3000/api/tasks
```

Atualizar parcialmente:

```bash
curl -X PATCH http://localhost:3000/api/tasks/uuid-gerado ^
  -H "Content-Type: application/json" ^
  -d "{\"status\":\"completed\"}"
```

As tarefas são armazenadas somente em memória. Elas podem ser perdidas quando a aplicação reinicia, é publicada novamente ou entra em modo de espera no Render. Esta versão não usa banco de dados nem oferece persistência dos dados.
