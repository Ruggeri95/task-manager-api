const express = require('express')
const router = express.Router()
const authMiddleware = require('../middlewares/authMiddleware')
const { getById, update, remove } = require('../controllers/taskController')

router.use(authMiddleware)

router.get('/:id', getById)
router.put('/:id', update)
router.delete('/:id', remove)

module.exports = router