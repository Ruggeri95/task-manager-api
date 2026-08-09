const express = require('express')
const router = express.Router()
const authMiddleware = require('../middlewares/authMiddleware')
const requireAdmin = require('../middlewares/requireAdmin')
const { listUsers } = require('../controllers/adminController')

router.use(authMiddleware)
router.use(requireAdmin)

router.get('/users', listUsers)

module.exports = router

