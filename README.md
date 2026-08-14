# Task Manager API

API REST para gerenciamento de tarefas, com autenticação de usuários, projetos e controle de acesso por perfil (role). Desenvolvida como projeto de estudo prático em Node.js, aplicando autenticação segura, boas práticas de organização de código e integração com banco de dados relacional na nuvem.

## Sobre o projeto

O Task Manager API permite que usuários se cadastrem, façam login de forma segura (JWT + senhas criptografadas) e gerenciem projetos e tarefas vinculados à sua conta. O projeto foi construído do zero como parte de um processo de transição de carreira para desenvolvimento backend, com foco em aprender Node.js na prática.

## Live Demo

A API está em produção no Render: **https://task-manager-api-uq9q.onrender.com**

> Como está hospedada no plano gratuito do Render, o serviço "hiberna" após um período de inatividade — a primeira requisição após um tempo parado pode levar de 30 a 50 segundos para responder enquanto o serviço "acorda". Requisições seguintes são rápidas normalmente.

Teste rápido pelo navegador: [https://task-manager-api-uq9q.onrender.com/](https://task-manager-api-uq9q.onrender.com/) — deve retornar `{"message": "API rodando"}`.

Para testar as demais rotas (autenticação, projetos, tarefas), use uma ferramenta como Postman ou Insomnia, substituindo `http://localhost:3000` pela URL acima nos exemplos da seção [Documentação da API](#documentação-da-api).

## Tecnologias utilizadas

- **Node.js** — ambiente de execução JavaScript no servidor
- **Express** — framework para criação de rotas e middlewares
- **PostgreSQL** (via [Neon](https://neon.tech)) — banco de dados relacional na nuvem
- **pg** — driver de conexão do Node.js com PostgreSQL
- **bcrypt** — hashing seguro de senhas
- **jsonwebtoken (JWT)** — autenticação baseada em token
- **dotenv** — gerenciamento de variáveis de ambiente
- **nodemon** — reinício automático do servidor em desenvolvimento

## Arquitetura do banco de dados

O banco possui três tabelas principais, relacionadas da seguinte forma:

```
users (1) ──────< (N) projects (1) ──────< (N) tasks
```

- Um **usuário** pode ter vários **projetos**
- Um **projeto** pode ter várias **tarefas**
- Cada tarefa/projeto é vinculado ao seu dono via chave estrangeira (`user_id` / `project_id`)

### Schema resumido

**users**
| Coluna | Tipo | Descrição |
|---|---|---|
| id | SERIAL PK | Identificador único |
| name | VARCHAR(100) | Nome do usuário |
| email | VARCHAR(150) UNIQUE | Email de login |
| password_hash | VARCHAR(255) | Senha criptografada (bcrypt) |
| role | VARCHAR(20) | 'user' ou 'admin' |
| created_at | TIMESTAMP | Data de criação |

**projects**
| Coluna | Tipo | Descrição |
|---|---|---|
| id | SERIAL PK | Identificador único |
| name | VARCHAR(150) | Nome do projeto |
| description | TEXT | Descrição opcional |
| user_id | INTEGER FK → users(id) | Dono do projeto |
| created_at | TIMESTAMP | Data de criação |

**tasks**
| Coluna | Tipo | Descrição |
|---|---|---|
| id | SERIAL PK | Identificador único |
| title | VARCHAR(150) | Título da tarefa |
| description | TEXT | Descrição opcional |
| status | VARCHAR(20) | 'pending', 'in_progress', 'done' |
| project_id | INTEGER FK → projects(id) | Projeto ao qual pertence |
| created_at | TIMESTAMP | Data de criação |

## Estrutura de pastas

```
task-manager-api/
├── src/
│   ├── server.js                 # Ponto de entrada da aplicação
│   ├── config/
│   │   └── db.js                 # Configuração de conexão com PostgreSQL
│   ├── controllers/
│   │   ├── authController.js     # Lógica de cadastro e login
│   │   ├── projectController.js  # CRUD de projetos + autorização por dono
│   │   └── taskController.js     # CRUD de tarefas + autorização em cascata
│   ├── middlewares/
│   │   └── authMiddleware.js     # Proteção de rotas via JWT
│   ├── models/
│   │   ├── userModel.js          # Consultas SQL relacionadas a usuários
│   │   ├── projectModel.js       # Consultas SQL relacionadas a projetos
│   │   └── taskModel.js          # Consultas SQL relacionadas a tarefas
│   └── routes/
│       ├── authRoutes.js         # Rotas de autenticação
│       ├── projectRoutes.js      # Rotas de projetos + tarefas aninhadas
│       └── taskRoutes.js         # Rotas de tarefas (buscar/editar/deletar)
├── .env                          # Variáveis de ambiente (não versionado)
├── .gitignore
├── package.json
└── README.md
```

## Como rodar o projeto localmente

### Pré-requisitos

- [Node.js](https://nodejs.org) instalado (v18 ou superior recomendado)
- Uma conta gratuita no [Neon](https://neon.tech) (ou outro banco PostgreSQL)

### Passo a passo

1. Clone o repositório:
   ```bash
   git clone https://github.com/SEU_USUARIO/task-manager-api.git
   cd task-manager-api
   ```

2. Instale as dependências:
   ```bash
   npm install
   ```

3. Crie um arquivo `.env` na raiz do projeto com o seguinte conteúdo:
   ```
   DATABASE_URL=postgresql://usuario:senha@host.neon.tech/nomedobanco?sslmode=require
   JWT_SECRET=uma_chave_secreta_bem_dificil_de_adivinhar
   ```

4. Crie as tabelas no seu banco PostgreSQL (via SQL Editor do Neon ou outro cliente):
   ```sql
   CREATE TABLE users (
       id SERIAL PRIMARY KEY,
       name VARCHAR(100) NOT NULL,
       email VARCHAR(150) UNIQUE NOT NULL,
       password_hash VARCHAR(255) NOT NULL,
       role VARCHAR(20) DEFAULT 'user',
       created_at TIMESTAMP DEFAULT NOW()
   );

   CREATE TABLE projects (
       id SERIAL PRIMARY KEY,
       name VARCHAR(150) NOT NULL,
       description TEXT,
       user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
       created_at TIMESTAMP DEFAULT NOW()
   );

   CREATE TABLE tasks (
       id SERIAL PRIMARY KEY,
       title VARCHAR(150) NOT NULL,
       description TEXT,
       status VARCHAR(20) DEFAULT 'pending',
       project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
       created_at TIMESTAMP DEFAULT NOW()
   );
   ```

5. Inicie o servidor em modo desenvolvimento:
   ```bash
   npm run dev
   ```

6. O servidor estará rodando em `http://localhost:3000`.

## Documentação da API

### Autenticação

#### `POST /auth/register`

Cadastra um novo usuário.

**Body:**
```json
{
  "name": "Lucas",
  "email": "lucas@teste.com",
  "password": "senha123"
}
```

**Resposta (201 Created):**
```json
{
  "user": {
    "id": 1,
    "name": "Lucas",
    "email": "lucas@teste.com",
    "role": "user",
    "created_at": "2026-08-01T23:03:31.563Z"
  }
}
```

**Possíveis erros:**
- `400` — Nome, email ou senha não fornecidos
- `409` — Email já cadastrado

---

#### `POST /auth/login`

Autentica um usuário e retorna um token JWT.

**Body:**
```json
{
  "email": "lucas@teste.com",
  "password": "senha123"
}
```

**Resposta (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "name": "Lucas",
    "email": "lucas@teste.com",
    "role": "user"
  }
}
```

**Possíveis erros:**
- `400` — Email ou senha não fornecidos
- `401` — Credenciais inválidas

---

### Autenticação em rotas protegidas

Rotas protegidas exigem o token JWT no cabeçalho `Authorization`, no formato:

```
Authorization: Bearer SEU_TOKEN_AQUI
```

**Possíveis erros:**
- `401` — Token não fornecido, formato inválido, ou token inválido/expirado

Todas as rotas abaixo (projetos e tarefas) exigem esse cabeçalho.

---

### Projetos

Um projeto pertence a um usuário. Só o dono do projeto pode visualizá-lo, editá-lo ou deletá-lo.

#### `POST /projects`

Cria um novo projeto vinculado ao usuário autenticado.

**Body:**
```json
{
  "name": "Meu projeto",
  "description": "Descrição opcional"
}
```

**Resposta (201 Created):** objeto `project` com `id`, `name`, `description`, `user_id` e `created_at`.

---

#### `GET /projects`

Lista todos os projetos do usuário autenticado.

**Resposta (200 OK):** array `projects`.

---

#### `GET /projects/:id`

Retorna os detalhes de um projeto específico.

**Possíveis erros:**
- `404` — Projeto não encontrado
- `403` — Projeto pertence a outro usuário

---

#### `PUT /projects/:id`

Atualiza nome e descrição de um projeto.

**Body:**
```json
{
  "name": "Nome atualizado",
  "description": "Nova descrição"
}
```

**Possíveis erros:** `400`, `403`, `404`

---

#### `DELETE /projects/:id`

Remove um projeto (e, em cascata, todas as suas tarefas).

**Resposta:** `204 No Content`

**Possíveis erros:** `403`, `404`

---

### Tarefas

Uma tarefa pertence a um projeto, que por sua vez pertence a um usuário. A autorização é verificada "em cascata": a API confirma que o projeto da tarefa pertence ao usuário autenticado antes de permitir qualquer ação.

#### `POST /projects/:projectId/tasks`

Cria uma nova tarefa dentro de um projeto.

**Body:**
```json
{
  "title": "Configurar autenticação",
  "description": "Implementar JWT e bcrypt"
}
```

**Resposta (201 Created):** objeto `task` com `id`, `title`, `description`, `status` (padrão: `pending`), `project_id` e `created_at`.

**Possíveis erros:** `400`, `403`, `404` (projeto não encontrado/não pertence ao usuário)

---

#### `GET /projects/:projectId/tasks`

Lista todas as tarefas de um projeto.

**Resposta (200 OK):** array `tasks`.

---

#### `GET /tasks/:id`

Retorna os detalhes de uma tarefa específica.

**Possíveis erros:** `403`, `404`

---

#### `PUT /tasks/:id`

Atualiza título, descrição e/ou status de uma tarefa.

**Body:**
```json
{
  "title": "Configurar autenticação JWT",
  "description": "Implementado com sucesso",
  "status": "done"
}
```

> Valores esperados para `status`: `pending`, `in_progress`, `done`.

**Possíveis erros:** `400`, `403`, `404`

---

#### `DELETE /tasks/:id`

Remove uma tarefa.

**Resposta:** `204 No Content`

**Possíveis erros:** `403`, `404`

## Roadmap do projeto

- [x] Setup inicial do servidor Express
- [x] Conexão com PostgreSQL (Neon)
- [x] Cadastro e login de usuários (JWT + bcrypt)
- [x] Middleware de autenticação
- [x] CRUD de projetos (com autorização por dono)
- [x] CRUD de tarefas (com autorização em cascata via projeto)
- [x] Autorização por role (admin vs usuário comum)
- [x] Validação de dados (Zod/Joi)
- [x] Paginação e filtros
- [x] Testes automatizados (Jest + Supertest)
- [ ] Documentação Swagger/OpenAPI
- [x] Deploy (Render)

## Autor

**Lucas Guimarães Ruggeri**
Full Stack Developer em transição de carreira, com background em análise de dados comerciais e foco atual em desenvolvimento backend com Node.js.

- LinkedIn: https://www.linkedin.com/in/lucas-ruggeri-285229175/
- GitHub: https://github.com/Ruggeri95
