const { z } = require('zod')

const createProjectSchema = z.object({
    name: z.string().min(2,'O nome do projeto precisa ter pelo menos 2 caracteres'),
    description: z.string().optional()
})

module.exports = { createProjectSchema }