require('dotenv').config();
const express = require('express');
const pool = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const authMiddleware = require('./middlewares/authMiddleware')

const app = express();
app.use(express.json());  

app.get('/', (req, res) => {
  res.json({ message: 'API rodando' });
});

app.use('/auth', authRoutes);  

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});

app.get('/test-auth', authMiddleware, (req,res) => {
    res.json({message: 'Você está autenticado', userId: req.userId, role: req.userRole})
})