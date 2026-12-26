
const express = require('express')
const router = express.Router()

const {
  getAdminStats,
  getAllUsers,
  updateUserStatus
} = require('../controllers/adminController')

const { protect, adminOnly } = require('../middleware/authMiddleware')

// Admin statistics
router.get('/stats', protect, adminOnly, getAdminStats)

// Get all registered users
router.get('/users', protect, adminOnly, getAllUsers)

// Activate or deactivate a user
router.patch('/users/:userId/status', protect, adminOnly, updateUserStatus)

module.exports = router
