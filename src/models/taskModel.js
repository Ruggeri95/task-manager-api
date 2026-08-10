const pool = require('../config/db')

// Create a new task linked to a project
async function createTask(title, description, projectId){
    const result = await pool.query(
        'INSERT INTO tasks (title, description, project_id) VALUES ($1,$2,$3) RETURNING *',
        [title, description, projectId]
    )
    return result.rows[0]
}

// Lists all tasks in a project
async function findTasksByProjectId(projectId, { status, page = 1, limit = 10 }) {
  const offset = (page - 1) * limit;

  let query = 'SELECT * FROM tasks WHERE project_id = $1';
  const params = [projectId];

  if (status) {
    params.push(status);
    query += ` AND status = $${params.length}`;
  }

  query += ' ORDER BY created_at DESC';

  params.push(limit);
  query += ` LIMIT $${params.length}`;

  params.push(offset);
  query += ` OFFSET $${params.length}`;

  const result = await pool.query(query, params);
  return result.rows;
}

// Counts the total number of tasks in a project (considering the filter) to calculate the total number of pages
async function countTasksByProjectId(projectId, { status }) {
  let query = 'SELECT COUNT(*) FROM tasks WHERE project_id = $1';
  const params = [projectId];

  if (status) {
    params.push(status);
    query += ` AND status = $${params.length}`;
  }

  const result = await pool.query(query, params);
  return parseInt(result.rows[0].count, 10);
}

// Search for a specific task by ID
async function findTaskById(id){
    const result = await pool.query('SELECT * FROM tasks WHERE id = $1', [id])
    return result.rows[0]
}

// Update a task
async function updateTask(id, title, description, status){
    const result = await pool.query(
        'UPDATE tasks SET title = $1, description = $2, status = $3 WHERE id = $4 RETURNING *',
        [title, description, status, id]
    )
    return result.rows[0]
}

// Delete a task
async function deleteTask(id) {
  await pool.query('DELETE FROM tasks WHERE id = $1', [id]);
}

module.exports = {
    createTask,
    findTasksByProjectId,
    countTasksByProjectId,
    findTaskById,
    updateTask,
    deleteTask,
}