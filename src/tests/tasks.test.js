const request = require('supertest');
const app = require('../app');
const pool = require('../config/db');

describe('Tarefas', () => {
  const testUser = {
    name: 'Usuario Tarefas',
    email: 'teste.tasks@example.com',
    password: 'senha123',
  };

  let token;
  let projectId;
  let createdTaskId;

  beforeAll(async () => {
    await pool.query('DELETE FROM users WHERE email = $1', [testUser.email]);

    await request(app).post('/auth/register').send(testUser);
    const loginResponse = await request(app).post('/auth/login').send({
      email: testUser.email,
      password: testUser.password,
    });
    token = loginResponse.body.token;

    const projectResponse = await request(app)
      .post('/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Projeto para Tarefas', description: 'Usado nos testes de tasks' });
    projectId = projectResponse.body.project.id;
  });

  afterAll(async () => {
    await pool.query('DELETE FROM users WHERE email = $1', [testUser.email]);
    await pool.end();
  });

  test('deve criar uma nova tarefa dentro do projeto', async () => {
    const response = await request(app)
      .post(`/projects/${projectId}/tasks`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Tarefa de Teste', description: 'Criada via Jest' });

    expect(response.status).toBe(201);
    expect(response.body.task.title).toBe('Tarefa de Teste');
    expect(response.body.task.status).toBe('pending');

    createdTaskId = response.body.task.id;
  });

  test('não deve criar tarefa sem título (validação)', async () => {
    const response = await request(app)
      .post(`/projects/${projectId}/tasks`)
      .set('Authorization', `Bearer ${token}`)
      .send({ description: 'Sem título' });

    expect(response.status).toBe(400);
  });

  test('não deve criar tarefa em projeto que não existe', async () => {
    const response = await request(app)
      .post('/projects/999999/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Tarefa órfã' });

    expect(response.status).toBe(404);
  });

  test('deve listar as tarefas do projeto', async () => {
    const response = await request(app)
      .get(`/projects/${projectId}/tasks`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body.tasks)).toBe(true);
    expect(response.body.pagination).toBeDefined();
  });

  test('deve filtrar tarefas por status', async () => {
    const response = await request(app)
      .get(`/projects/${projectId}/tasks?status=pending`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    response.body.tasks.forEach((task) => {
      expect(task.status).toBe('pending');
    });
  });

  test('deve buscar uma tarefa específica pelo id', async () => {
    const response = await request(app)
      .get(`/tasks/${createdTaskId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.task.id).toBe(createdTaskId);
  });

  test('deve atualizar uma tarefa', async () => {
    const response = await request(app)
      .put(`/tasks/${createdTaskId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Tarefa Atualizada', status: 'done' });

    expect(response.status).toBe(200);
    expect(response.body.task.status).toBe('done');
  });

  test('não deve atualizar tarefa com status inválido', async () => {
    const response = await request(app)
      .put(`/tasks/${createdTaskId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Tarefa Teste', status: 'inexistente' });

    expect(response.status).toBe(400);
  });

  test('deve deletar uma tarefa', async () => {
    const response = await request(app)
      .delete(`/tasks/${createdTaskId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(204);
  });
});