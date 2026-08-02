const express = require('express');
const router = express.Router();
const authMiddleware = require('../middlewares/authMiddleware');
const { create, list, getById, update, remove } = require('../controllers/projectController');

router.use(authMiddleware); // aplica autenticação a TODAS as rotas deste arquivo

router.post('/', create);
router.get('/', list);
router.get('/:id', getById);
router.put('/:id', update);
router.delete('/:id', remove);

module.exports = router;