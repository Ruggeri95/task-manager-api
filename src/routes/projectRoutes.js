const express = require('express');
const router = express.Router();
const validate = require('../middlewares/validate')
const authMiddleware = require('../middlewares/authMiddleware');
const { createProjectSchema } = require('../schemas/projectSchemas')
const { createTaskSchema } = require('../schemas/taskSchemas')
const { create, list, getById, update, remove } = require('../controllers/projectController');
const { create: createTask, list: listTasks } = require('../controllers/taskController');

router.use(authMiddleware); // aplica autenticação a TODAS as rotas deste arquivo

router.post('/', validate(createProjectSchema), create);
router.get('/', list);
router.get('/:id', getById);
router.put('/:id', validate(createProjectSchema), update);
router.delete('/:id', remove);

router.post('/:projectId/tasks', validate(createTaskSchema), createTask)
router.get('/:projectId/tasks', listTasks)

module.exports = router;