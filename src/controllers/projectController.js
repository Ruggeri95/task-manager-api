const {
  createProject,
  findProjectsByUserId,
  findProjectById,
  updateProject,
  deleteProject,
} = require('../models/projectModel');

// POST /projects
async function create(req, res) {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'O nome do projeto é obrigatório' });
    }

    const project = await createProject(name, description, req.userId);
    res.status(201).json({ project });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao criar projeto' });
  }
}

// GET /projects
async function list(req, res) {
  try {
    const projects = await findProjectsByUserId(req.userId);
    res.json({ projects });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao listar projetos' });
  }
}

// GET /projects/:id
async function getById(req, res) {
  try {
    const project = await findProjectById(req.params.id);

    if (!project) {
      return res.status(404).json({ error: 'Projeto não encontrado' });
    }

    if (project.user_id !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({ error: 'Você não tem permissão para acessar este projeto' });
    }

    res.json({ project });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao buscar projeto' });
  }
}

// PUT /projects/:id
async function update(req, res) {
  try {
    const { name, description } = req.body;

    const project = await findProjectById(req.params.id);

    if (!project) {
      return res.status(404).json({ error: 'Projeto não encontrado' });
    }

    if (project.user_id !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({ error: 'Você não tem permissão para acessar este projeto' });
    }

    if (!name) {
      return res.status(400).json({ error: 'O nome do projeto é obrigatório' });
    }

    const updated = await updateProject(req.params.id, name, description);
    res.json({ project: updated });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao atualizar projeto' });
  }
}

// DELETE /projects/:id
async function remove(req, res) {
  try {
    const project = await findProjectById(req.params.id);

    if (!project) {
      return res.status(404).json({ error: 'Projeto não encontrado' });
    }

    if (project.user_id !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({ error: 'Você não tem permissão para acessar este projeto' });
    }

    await deleteProject(req.params.id);
    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao deletar projeto' });
  }
}

module.exports = { create, list, getById, update, remove };