const {
    createTask,
    findTasksByProjectId,
    countTasksByProjectId,
    findTaskById,
    updateTask,
    deleteTask
} = require('../models/taskModel')
const { findProjectById } = require('../models/projectModel')

// Helper function: confirms that the project exists AND belongs to the logged-in user
async function getOwnedProjectOrFail(projectId, userId, userRole, res) {
    const project = await findProjectById(projectId);

    if (!project) {
        res.status(404).json({ error: 'Projeto não encontrado' });
        return null;
    }

    if (project.user_id !== userId && userRole !== 'admin') {
        res.status(403).json({ error: 'Você não tem permissão para acessar este projeto' });
        return null;
    }

    return project;
}

// POST /projects/:projectId/tasks
async function create(req, res) {
    try {
        const { projectId } = req.params
        const { title, description } = req.body

        const project = await getOwnedProjectOrFail(projectId, req.userId, req.userRole, res)
        if (!project) return; // The response has already been sent within the helper function.

        const task = await createTask(title, description, projectId)
        res.status(201).json({ task })
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Erro ao criar tarefa' })
    }
}

// GET /projects/:projectId/tasks
async function list(req, res) {
    try {
        const { projectId } = req.params
        const { status, page = 1, limit = 10 } = req.query

        const project = await getOwnedProjectOrFail(projectId, req.userId, req.userRole, res)
        if (!project) return

        const pageNumber = Number(page)
        const limitNumber = Number(limit)

        const tasks = await findTasksByProjectId(projectId, { status, page: pageNumber, limit: limitNumber })
        const total = await countTasksByProjectId(projectId, { status })

        res.json({
            tasks,
            pagination: {
                page: pageNumber,
                limit: limitNumber,
                total,
                totalPages: Math.ceil(total / limitNumber),
            },
        })
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Erro ao listar tarefas' })
    }
}

// GET /tasks/:id
async function getById(req, res) {
    try {
        const task = await findTaskById(req.params.id)

        if (!task) {
            return res.status(404).json({ error: 'Tarefa não encontrada' })
        }

        const project = await getOwnedProjectOrFail(task.project_id, req.userId, req.userRole, res)
        if (!project) return

        res.json({ task })
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Erro ao buscar tarefa' })
    }
}

// PUT /tasks/:id
async function update(req, res) {
    try {
        const { title, description, status } = req.body

        const task = await findTaskById(req.params.id)
        if (!task) {
            return res.status(404).json({ error: 'Tarefa não encontrada' })
        }

        const project = await getOwnedProjectOrFail(task.project_id, req.userId, req.userRole, res)
        if (!project) return

        const updated = await updateTask(req.params.id, title, description, status || task.status)
        res.json({ task: updated })
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Erro ao atualizar tarefa' })
    }
}

// DELETE /task/:id
async function remove(req, res) {
    try {
        const task = await findTaskById(req.params.id)
        if (!task) {
            return res.status(404).json({ error: 'Tarefa não encontrada' })
        }

        const project = await getOwnedProjectOrFail(task.project_id, req.userId, req.userRole, res)
        if (!project) return

        await deleteTask(req.params.id)
        res.status(204).send()
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Erro ao deletar tarefa' })
    }
}

module.exports = { create, list, getById, update, remove }