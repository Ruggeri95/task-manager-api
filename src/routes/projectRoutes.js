const express = require('express');
const router = express.Router();
const validate = require('../middlewares/validate')
const authMiddleware = require('../middlewares/authMiddleware');
const { createProjectSchema } = require('../schemas/projectSchemas')
const { createTaskSchema } = require('../schemas/taskSchemas')
const { create, list, getById, update, remove } = require('../controllers/projectController');
const { create: createTask, list: listTasks } = require('../controllers/taskController');

router.use(authMiddleware); // aplica autenticação a TODAS as rotas deste arquivo

/**
 * @swagger
 * /projects:
 *   post:
 *     summary: Cria um novo projeto
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 example: Meu Projeto
 *               description:
 *                 type: string
 *                 example: Descrição opcional
 *     responses:
 *       201:
 *         description: Projeto criado com sucesso
 *       400:
 *         description: Dados inválidos
 */
router.post('/', validate(createProjectSchema), create);

/**
 * @swagger
 * /projects:
 *   get:
 *     summary: Lista os projetos do usuário autenticado
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de projetos
 */
router.get('/', list);

/**
 * @swagger
 * /projects/{id}:
 *   get:
 *     summary: Busca um projeto específico
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Projeto encontrado
 *       404:
 *         description: Projeto não encontrado
 *       403:
 *         description: Sem permissão para acessar este projeto
 */
router.get('/:id', getById);

/**
 * @swagger
 * /projects/{id}:
 *   put:
 *     summary: Atualiza um projeto
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Projeto atualizado
 */
router.put('/:id', validate(createProjectSchema), update);

/**
 * @swagger
 * /projects/{id}:
 *   delete:
 *     summary: Deleta um projeto
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Projeto deletado com sucesso
 */
router.delete('/:id', remove);

/**
 * @swagger
 * /projects/{projectId}/tasks:
 *   post:
 *     summary: Cria uma tarefa dentro de um projeto
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *             properties:
 *               title:
 *                 type: string
 *                 example: Configurar autenticação
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Tarefa criada com sucesso
 */
router.post('/:projectId/tasks', validate(createTaskSchema), createTask)

/**
 * @swagger
 * /projects/{projectId}/tasks:
 *   get:
 *     summary: Lista as tarefas de um projeto, com filtro e paginação
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, in_progress, done]
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Lista de tarefas com metadados de paginação
 */
router.get('/:projectId/tasks', listTasks)

module.exports = router;