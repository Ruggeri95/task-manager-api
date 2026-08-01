const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const { findUserByEmail, createUser } = require('../models/userModel')

// New user registration
async function register(req, res) {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Nome, email e senha são obrigatórios' });
    }

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({ error: 'Email já cadastrado' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const newUser = await createUser(name, email, passwordHash);

    res.status(201).json({ user: newUser });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao cadastrar usuário' });
  }
}

// Login
async function login(req, res) {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({ error: 'Email e senha são obrigatórios' })
        }

        const user = await findUserByEmail(email)
        if (!user) {
            return res.status(401).json({ error: 'Credenciais inválidas' })
        }

        const passwordMatches = await bcrypt.compare(password, user.password_hash)
        if (!passwordMatches) {
            return res.status(401).json({ error: 'Credenciais inválidas' })
        }

        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        )

        res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } })
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: 'Erro ao fazer login' })
    }
}

module.exports = { register, login }