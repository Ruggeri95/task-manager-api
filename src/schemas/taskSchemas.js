const { z } = require('zod')

const createTaskSchema = z.object({
    title: z.string().min(2,'O título da tarefa precisa ter pelo menos 2 caracteres'),
    description: z.string().optional()
})

const updateTaskSchema = z.object({
    title: z.string().min(2,'O título da tarefa precisa ter pelo menos 2 caracteres'),
    description: z.string().optional(),
    status: z.enum(['pending', 'in_progress', 'done']).optional()
})

module.exports = { createTaskSchema, updateTaskSchema }