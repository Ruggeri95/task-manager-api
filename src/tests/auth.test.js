const request = require('supertest');
const app = require('../app');
const pool = require('../config/db');

describe('Autenticação', () => {
  const testUser = {
    name: 'Usuario Teste',
    email: 'teste.auth@example.com',
    password: 'senha123',
  };

// Cleans up the test user before and after running the tests,
// ensuring that each execution starts "from scratch"

  beforeAll(async () => {
    await pool.query('DELETE FROM users WHERE email = $1', [testUser.email]);
  });

  afterAll(async () => {
    await pool.query('DELETE FROM users WHERE email = $1', [testUser.email]);
    await pool.end(); // Closes the database connection at the end of the tests.
  });

  test('deve cadastrar um novo usuário com sucesso', async () => {
    const response = await request(app).post('/auth/register').send(testUser);

    expect(response.status).toBe(201);
    expect(response.body.user.email).toBe(testUser.email);
    expect(response.body.user.password_hash).toBeUndefined();
  });

  test('não deve permitir cadastro com email já existente', async () => {
    const response = await request(app).post('/auth/register').send(testUser);

    expect(response.status).toBe(409);
  });

  test('não deve cadastrar com dados inválidos (email mal formatado)', async () => {
    const response = await request(app).post('/auth/register').send({
      name: 'Outro',
      email: 'nao-e-email',
      password: '123456',
    });

    expect(response.status).toBe(400);
  });

  test('deve fazer login com credenciais corretas', async () => {
    const response = await request(app).post('/auth/login').send({
      email: testUser.email,
      password: testUser.password,
    });

    expect(response.status).toBe(200);
    expect(response.body.token).toBeDefined();
  });

  test('não deve fazer login com senha incorreta', async () => {
    const response = await request(app).post('/auth/login').send({
      email: testUser.email,
      password: 'senhaErrada',
    });

    expect(response.status).toBe(401);
  });
});