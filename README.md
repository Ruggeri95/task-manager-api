# Task Manager API

API REST para gerenciamento de tarefas, com autenticação de usuários, projetos e controle de acesso por perfil (role). Desenvolvida como projeto de estudo prático em Node.js, aplicando autenticação segura, testes automatizados, documentação interativa e boas práticas de organização de código, com integração a um banco de dados relacional na nuvem.

## Live Demo

A API está em produção no Render: **https://task-manager-api-uq9q.onrender.com**

> Como está hospedada no plano gratuito do Render, o serviço "hiberna" após um período de inatividade — a primeira requisição após um tempo parado pode levar de 30 a 50 segundos para responder enquanto o serviço "acorda". Requisições seguintes são rápidas normalmente.

Teste rápido pelo navegador: [https://task-manager-api-uq9q.onrender.com/](https://task-manager-api-uq9q.onrender.com/) — deve retornar `{"message": "API rodando"}`.

### Documentação interativa (Swagger)

Todas as rotas podem ser exploradas e testadas diretamente pelo navegador, sem precisar de Postman:

**https://task-manager-api-uq9q.onrender.com/api-docs**

Para testar rotas protegidas: faça login pela rota `/auth/login`, copie o `token` retornado, clique em **"Authorize"** no topo da página e cole o token (sem a palavra "Bearer" na frente — o Swagger adiciona isso automaticamente).

## Sobre o projeto

O Task Manager API permite que usuários se cadastrem, façam login de forma segura (JWT + senhas criptografadas) e gerenciem projetos e tarefas vinculados à sua conta. O projeto foi construído do zero como parte de um processo de transição de carreira para desenvolvimento backend, com foco em aprender Node.js na prática — cobrindo desde a modelagem do banco de dados até deploy, testes automatizados e documentação profissional.

## Funcionalidades

- **Autenticação segura**: cadastro e login com JWT e hashing de senhas via bcrypt
- **Autorização em múltiplas camadas**:
  - Por posse de recurso — cada usuário só acessa seus próprios projetos e tarefas
  - Por role — rotas e ações administrativas exclusivas para usuários `admin`
- **CRUD completo** de projetos e tarefas, com relacionamento hierárquico (usuário → projeto → tarefa)
- **Validação de dados** com Zod, incluindo mensagens de erro detalhadas por campo
- **Paginação e filtros** na listagem de tarefas (por status, página e limite de resultados)
- **Testes automatizados** (Jest + Supertest), cobrindo autenticação, autorização e os fluxos de CRUD
- **Documentação interativa** com Swagger/OpenAPI
- **Deploy em produção** com integração contínua a partir do GitHub

## Tecnologias utilizadas

- **Node.js** — ambiente de execução JavaScript no servidor
- **Express** — framework para criação de rotas e middlewares
- **PostgreSQL** (via [Neon](https://neon.tech)) — banco de dados relacional na nuvem, com branch isolado para testes
- **pg** — driver de conexão do Node.js com PostgreSQL
- **bcrypt** — hashing seguro de senhas
- **jsonwebtoken (JWT)** — autenticação baseada em token
- **Zod** — validação de dados de entrada
- **Jest + Supertest** — testes automatizados de integração
- **Swagger (swagger-jsdoc + swagger-ui-express)** — documentação interativa da API
- **dotenv** — gerenciamento de variáveis de ambiente
- **nodemon** — reinício automático do servidor em desenvolvimento
- **Render** — hospedagem e deploy contínuo

## Arquitetura do banco de dados

O banco possui três tabelas principais, relacionadas da seguinte forma:

```
users (1) ──────< (N) projects (1) ──────< (N) tasks
```

- Um **usuário** pode ter vários **projetos**
- Um **projeto** pode ter várias **tarefas**
- Cada tarefa/projeto é vinculado ao seu dono via chave estrangeira (`user_id` / `project_id`), com `ON DELETE CASCADE`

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
│   ├── app.js                    # Configuração do Express (rotas e middlewares)
│   ├── server.js                 # Ponto de entrada — inicia o servidor
│   ├── config/
│   │   ├── db.js                 # Configuração de conexão com PostgreSQL
│   │   └── swagger.js            # Configuração da documentação OpenAPI
│   ├── controllers/
│   │   ├── authController.js     # Lógica de cadastro e login
│   │   ├── projectController.js  # CRUD de projetos + autorização por dono
│   │   ├── taskController.js     # CRUD de tarefas + autorização em cascata
│   │   └── adminController.js    # Rotas administrativas (listar usuários)
│   ├── middlewares/
│   │   ├── authMiddleware.js     # Proteção de rotas via JWT
│   │   ├── requireAdmin.js       # Restringe rotas a usuários admin
│   │   └── validate.js           # Middleware genérico de validação (Zod)
│   ├── models/
│   │   ├── userModel.js          # Consultas SQL relacionadas a usuários
│   │   ├── projectModel.js       # Consultas SQL relacionadas a projetos
│   │   ├── taskModel.js          # Consultas SQL relacionadas a tarefas
│   │   └── adminModel.js         # Consultas administrativas
│   ├── routes/
│   │   ├── authRoutes.js         # Rotas de autenticação
│   │   ├── projectRoutes.js      # Rotas de projetos + tarefas aninhadas
│   │   ├── taskRoutes.js         # Rotas de tarefas (buscar/editar/deletar)
│   │   └── adminRoutes.js        # Rotas administrativas
│   ├── schemas/
│   │   ├── authSchemas.js        # Schemas Zod (register/login)
│   │   ├── projectSchemas.js     # Schema Zod de projetos
│   │   └── taskSchemas.js        # Schemas Zod de tarefas
│   └── tests/
│       ├── health.test.js        # Teste de sanidade da configuração
│       ├── auth.test.js          # Testes de cadastro e login
│       ├── projects.test.js      # Testes do CRUD de projetos
│       └── tasks.test.js         # Testes do CRUD de tarefas
├── jest.config.js                # Configuração do Jest
├── jest.setup.js                 # Carrega variáveis do .env.test antes dos testes
├── .env                          # Variáveis de ambiente (não versionado)
├── .env.test                     # Variáveis do ambiente de testes (não versionado)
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
   git clone https://github.com/Ruggeri95/task-manager-api.git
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

6. O servidor estará rodando em `http://localhost:3000`, e a documentação interativa em `http://localhost:3000/api-docs`.

## Rodando os testes automatizados

Os testes rodam contra um banco de dados isolado, separado do banco de desenvolvimento/produção (recomenda-se usar um branch separado do Neon).

1. Crie um arquivo `.env.test` na raiz do projeto:
   ```
   DATABASE_URL=postgresql://usuario:senha@host.neon.tech/banco_de_testes?sslmode=require
   JWT_SECRET=mesma_chave_secreta_do_seu_env_principal
   ```

2. Rode a suíte de testes:
   ```bash
   npm test
   ```

A suíte cobre 22 testes, incluindo:
- Cadastro e login (sucesso, email duplicado, dados inválidos, credenciais incorretas)
- CRUD completo de projetos, com checagem de autenticação e validação
- CRUD completo de tarefas, incluindo autorização em cascata (projeto → tarefa), filtros e paginação

## Documentação da API

> A forma mais prática de explorar e testar todas as rotas é pela **[documentação interativa Swagger](https://task-manager-api-uq9q.onrender.com/api-docs)**. As seções abaixo resumem os principais endpoints.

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

**Possíveis erros:** `400` (dados inválidos) · `409` (email já cadastrado)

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

**Possíveis erros:** `400` (dados inválidos) · `401` (credenciais inválidas)

---

### Autenticação em rotas protegidas

Rotas protegidas exigem o token JWT no cabeçalho `Authorization`, no formato:

```
Authorization: Bearer SEU_TOKEN_AQUI
```

**Possíveis erros:** `401` (token não fornecido, formato inválido, ou expirado)

---

### Projetos

Um projeto pertence a um usuário. Apenas o dono do projeto (ou um usuário `admin`) pode visualizá-lo, editá-lo ou deletá-lo.

| Método | Rota | Descrição |
|---|---|---|
| POST | `/projects` | Cria um novo projeto |
| GET | `/projects` | Lista os projetos do usuário autenticado |
| GET | `/projects/:id` | Busca um projeto específico |
| PUT | `/projects/:id` | Atualiza um projeto |
| DELETE | `/projects/:id` | Remove um projeto (e suas tarefas, em cascata) |

**Exemplo — criar projeto:**
```json
POST /projects
{
  "name": "Meu projeto",
  "description": "Descrição opcional"
}
```

**Possíveis erros:** `400` (dados inválidos) · `403` (projeto de outro usuário) · `404` (não encontrado)

---

### Tarefas

Uma tarefa pertence a um projeto, que por sua vez pertence a um usuário. A autorização é verificada em cascata: a API confirma que o projeto da tarefa pertence ao usuário autenticado (ou que o usuário é `admin`) antes de permitir qualquer ação.

| Método | Rota | Descrição |
|---|---|---|
| POST | `/projects/:projectId/tasks` | Cria uma tarefa dentro de um projeto |
| GET | `/projects/:projectId/tasks` | Lista as tarefas do projeto, com filtro e paginação |
| GET | `/tasks/:id` | Busca uma tarefa específica |
| PUT | `/tasks/:id` | Atualiza uma tarefa |
| DELETE | `/tasks/:id` | Remove uma tarefa |

**Exemplo — criar tarefa:**
```json
POST /projects/2/tasks
{
  "title": "Configurar autenticação",
  "description": "Implementar JWT e bcrypt"
}
```

**Exemplo — listar com filtro e paginação:**
```
GET /projects/2/tasks?status=done&page=1&limit=10
```

Resposta inclui metadados de paginação:
```json
{
  "tasks": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 23,
    "totalPages": 3
  }
}
```

> Valores aceitos para `status`: `pending`, `in_progress`, `done`.

**Possíveis erros:** `400` (dados inválidos) · `403` (projeto/tarefa de outro usuário) · `404` (não encontrado)

---

### Administração

Rotas exclusivas para usuários com `role: "admin"`.

#### `GET /admin/users`

Lista todos os usuários cadastrados no sistema (sem expor senhas).

**Possíveis erros:** `403` (usuário autenticado, mas sem privilégios de admin)

## Roadmap do projeto

- [x] Setup inicial do servidor Express
- [x] Conexão com PostgreSQL (Neon)
- [x] Cadastro e login de usuários (JWT + bcrypt)
- [x] Middleware de autenticação
- [x] CRUD de projetos (com autorização por dono)
- [x] CRUD de tarefas (com autorização em cascata via projeto)
- [x] Autorização por role (admin vs usuário comum)
- [x] Validação de dados (Zod)
- [x] Paginação e filtros
- [x] Deploy (Render)
- [x] Testes automatizados (Jest + Supertest — 22 testes)
- [x] Documentação interativa (Swagger/OpenAPI)

## Autor

**Lucas Guimarães Ruggeri**
Full Stack Developer em transição de carreira, com background em análise de dados comerciais e foco atual em desenvolvimento backend com Node.js.

- LinkedIn: https://www.linkedin.com/in/lucas-ruggeri-285229175/
- GitHub: https://github.com/Ruggeri95
