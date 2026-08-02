# Task Manager API

API REST para gerenciamento de tarefas, com autenticação de usuários, projetos e controle de acesso por perfil (role). Desenvolvida como projeto de estudo prático em Node.js, aplicando autenticação segura, boas práticas de organização de código e integração com banco de dados relacional na nuvem.

## Sobre o projeto

O Task Manager API permite que usuários se cadastrem, façam login de forma segura (JWT + senhas criptografadas) e gerenciem projetos e tarefas vinculados à sua conta. O projeto foi construído do zero como parte de um processo de transição de carreira para desenvolvimento backend, com foco em aprender Node.js na prática.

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
│   ├── server.js              # Ponto de entrada da aplicação
│   ├── config/
│   │   └── db.js              # Configuração de conexão com PostgreSQL
│   ├── controllers/
│   │   └── authController.js  # Lógica de cadastro e login
│   ├── middlewares/
│   │   └── authMiddleware.js  # Proteção de rotas via JWT
│   ├── models/
│   │   └── userModel.js       # Consultas SQL relacionadas a usuários
│   └── routes/
│       └── authRoutes.js      # Definição das rotas de autenticação
├── .env                        # Variáveis de ambiente (não versionado)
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

---

> As rotas de **projetos** e **tarefas** (CRUD completo) estão em desenvolvimento e serão documentadas nesta seção conforme forem implementadas.

## Roadmap do projeto

- [x] Setup inicial do servidor Express
- [x] Conexão com PostgreSQL (Neon)
- [x] Cadastro e login de usuários (JWT + bcrypt)
- [x] Middleware de autenticação
- [ ] CRUD de projetos
- [ ] CRUD de tarefas
- [ ] Autorização por role (admin vs usuário comum)
- [ ] Validação de dados (Zod/Joi)
- [ ] Paginação e filtros
- [ ] Testes automatizados (Jest + Supertest)
- [ ] Documentação Swagger/OpenAPI
- [ ] Deploy (Render/Railway)

## Autor

**Lucas Guimarães Ruggeri**
Full Stack Developer em transição de carreira, com background em análise de dados comerciais e foco atual em desenvolvimento backend com Node.js.

- LinkedIn: https://www.linkedin.com/in/lucas-ruggeri-285229175/
- GitHub: https://github.com/Ruggeri95
