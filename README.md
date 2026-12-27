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

## Integração contínua

O workflow `.github/workflows/ci.yml` executa `npm ci` e `npm test` em cada `push` e `pull_request`, usando Node.js 22. Para ativá-lo, publique este projeto em um repositório GitHub; nenhuma configuração adicional de secrets é necessária.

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

Tarefas são mantidas apenas enquanto o processo está em execução e são removidas ao reiniciar a aplicação.
