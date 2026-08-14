const swaggerJsdoc = require('swagger-jsdoc')

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Task Manager API',
            version: '1.0.0',
            description: 'API REST para gerencimaneto de tarefas, com autenticação JWT, autorização por posse e por role, validação de dados e paginação',
        },
        servers: [
            {
                url: 'https://task-manager-api-uq9q.onrender.com',
                description: 'Produção'
            },
            {
                url: 'http://localhost:3000',
                description: 'Local'
            }
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT'
                }
            }
        },
        security: [{ bearerAuth: [] }]
    },
    apis: ['./src/routes/*.js'] // where swagger-jsdoc will look for the @swagger comments
}

const swaggerSpec = swaggerJsdoc(options)

module.exports = swaggerSpec