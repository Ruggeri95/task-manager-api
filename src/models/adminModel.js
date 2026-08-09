const pool = require('../config/db')

// Lists all registered users (without exposing password_hash)
async function findAllUsers(){
    const result = await pool.query(
        'SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC'
    )
    return result.rows
}

module.exports = { findAllUsers }