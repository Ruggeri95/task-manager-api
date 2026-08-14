const request = require('supertest')
const app = require('../app')

describe('Health check', () => {
    test('GET / deve retornar a mensagem de boas-vindas', async () => {
        const response = await request(app).get('/')

        expect(response.status).toBe(200)
        expect(response.body.message).toBe('API rodando')
    })
})