const pool = require('../config/db')

// Creates a new project linked to the user
async function createProject(name, description, userId){
    const result = await pool.query(
        'INSERT INTO projects (name, description, user_id) VALUES ($1,$2,$3) RETURNING *',
        [name, description, userId]
    )
    return result.rows[0]
}

// Lists all of a user's projects
async function findProjectsByUserId(userId){
    const result = await pool.query('SELECT * FROM projects WHERE user_id = $1', [userId])
    return result.rows
}

// Search for a specific project by ID.
async function findProjectById(id) {
  const result = await pool.query('SELECT * FROM projects WHERE id = $1', [id]);
  return result.rows[0];
}

// Update a project
async function updateProject(id, name, description){
    const result = await pool.query(
        'UPDATE projects SET name = $1, description = $2 WHERE id = $3 RETURNING *',
        [name, description, id]
    )
    return result.rows[0]
}

// Delete project
async function deleteProject(id){
    await pool.query('DELETE FROM projects WHERE id = $1', [id])
}

module.exports = {
    createProject,
    findProjectsByUserId,
    findProjectById,
    updateProject,
    deleteProject    
}