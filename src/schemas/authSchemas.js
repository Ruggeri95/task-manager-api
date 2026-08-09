const { z } = require('zod')

const registerSchema = z.object({
    name: z.string().min(2,'O nome precisa ter pelo menos 2 caracteres'),
    email: z.string().email('Email inválido'),
    password: z.string().min(6, 'A senha precisa ter pelo menos 6 caracteres')
})

const loginSchema = z.object({
    email: z.string().email('Email inválido'),
    password: z.string().min(1, 'A senha é obrigatória')
})

module.exports = { registerSchema, loginSchema }