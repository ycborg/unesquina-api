# CT Unesquina · API de Eventos

API do sistema de **Gerenciamento de Eventos Acadêmicos** do Centro de Tecnologia da Unesquina (universidade fictícia).
Feita com **Node.js + Express** e banco **PostgreSQL**.

> Trabalho de Desenvolvimento Web — Ycaro Gabriell Borges e Icaro Moura Siani.

A API ficou no ar durante a entrega e foi desligada depois da nota. Para usar, rode localmente ([como rodar](#como-rodar)).
O site está em [ycborg/unesquina](https://github.com/ycborg/unesquina), publicado em modo demonstração em https://ycborg.github.io/unesquina/.

## Rotas

| Método | Rota | O que faz |
|---|---|---|
| GET | `/health` | Diz se a API e o banco estão no ar |
| GET | `/eventos` | Lista os eventos em ordem de data |
| POST | `/eventos` | Cadastra um evento |

Exemplo de cadastro:

```http
POST /eventos
Content-Type: application/json

{
  "titulo": "Hackathon Unesquina",
  "descricao": "48 horas de desenvolvimento em equipes.",
  "data_evento": "12/12/2026",
  "local": "Laboratório 1"
}
```

Resposta `201 Created` com o evento salvo (incluindo o `id`). Dados inválidos retornam `400` com a mensagem de cada campo:

```json
{ "erro": "Dados inválidos.", "campos": { "data_evento": "Use uma data válida no formato dd/mm/aaaa." } }
```

## Variáveis de ambiente

| Variável | Para quê |
|---|---|
| `PORT` | Porta do servidor (a hospedagem informa; padrão 3000) |
| `DATABASE_URL` | Conexão com o Postgres: `postgres://usuario:senha@host:5432/banco` |
| `DATABASE_SSL` | `true` para bancos gerenciados que exigem SSL (Supabase, Neon) |
| `CORS_ORIGIN` | Endereços do front que podem chamar a API, separados por vírgula |

Copie `.env.example` para `.env` e preencha. O `.env` não vai para o GitHub.

## Banco de dados

A pasta [`db/`](db) cria tudo sozinha na primeira subida do container:

- `01-schema.sql`: a tabela `eventos` e a carga inicial, exatamente como no enunciado.
- `02-usuario-api.sh`: cria o usuário `eventos_api`, que a API usa. Ele **só pode ler e inserir** eventos (não apaga nem altera nada).

## Como rodar

**Tudo com Docker (banco + API):**

```bash
cp .env.example .env    # e troque as senhas
docker compose up -d --build
curl http://localhost:3010/eventos
```

**Só a API, com um Postgres que já existe:**

```bash
npm install
npm run dev             # lê o .env
```

## Segurança

- Credenciais só em variáveis de ambiente.
- Consultas parametrizadas (`$1, $2…`), sem concatenar texto do usuário no SQL.
- Validação de todos os campos no servidor, incluindo datas que não existem (ex.: 31/02).
- CORS liberado só para as origens configuradas.
- Limite de 10 cadastros a cada 10 minutos por IP.
- Erros internos não expõem detalhes do banco.
