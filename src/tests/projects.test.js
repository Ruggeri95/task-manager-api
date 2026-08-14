const request = require('supertest');
const app = require('../app');
const pool = require('../config/db');

describe('Projetos', () => {
  const testUser = {
    name: 'Usuario Projetos',
    email: 'teste.projects@example.com',
    password: 'senha123',
  };

  let token;
  let createdProjectId;

  beforeAll(async () => {
    await pool.query('DELETE FROM users WHERE email = $1', [testUser.email]);

    await request(app).post('/auth/register').send(testUser);
    const loginResponse = await request(app).post('/auth/login').send({
      email: testUser.email,
      password: testUser.password,
    });
    token = loginResponse.body.token;
  });

  afterAll(async () => {
    await pool.query('DELETE FROM users WHERE email = $1', [testUser.email]);
    await pool.end();
  });

  test('deve criar um novo projeto', async () => {
    const response = await request(app)
      .post('/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Projeto de Teste', description: 'Criado via Jest' });

    expect(response.status).toBe(201);
    expect(response.body.project.name).toBe('Projeto de Teste');

    createdProjectId = response.body.project.id;
  });

  test('não deve criar projeto sem token de autenticação', async () => {
    const response = await request(app)
      .post('/projects')
      .send({ name: 'Projeto sem token' });

    expect(response.status).toBe(401);
  });

  test('não deve criar projeto sem nome (validação)', async () => {
    const response = await request(app)
      .post('/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({ description: 'Sem nome' });

    expect(response.status).toBe(400);
  });

  test('deve listar os projetos do usuário', async () => {
    const response = await request(app)
      .get('/projects')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body.projects)).toBe(true);
  });

  test('deve buscar um projeto específico pelo id', async () => {
    const response = await request(app)
      .get(`/projects/${createdProjectId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.project.id).toBe(createdProjectId);
  });

  test('deve atualizar um projeto', async () => {
    const response = await request(app)
      .put(`/projects/${createdProjectId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Projeto Atualizado', description: 'Editado via Jest' });

    expect(response.status).toBe(200);
    expect(response.body.project.name).toBe('Projeto Atualizado');
  });

  test('deve deletar um projeto', async () => {
    const response = await request(app)
      .delete(`/projects/${createdProjectId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(204);
  });
});