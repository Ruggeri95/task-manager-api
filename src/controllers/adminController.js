const { findAllUsers } = require('../models/adminModel')

// GET /admin/users
async function listUsers(req,res){
    try{
        const users = await findAllUsers()
        res.json({users})
    }catch(error){
        console.error(error)
        res.status(500).json({error: 'Erro ao listar usuários'})
    }
}

module.exports = { listUsers}