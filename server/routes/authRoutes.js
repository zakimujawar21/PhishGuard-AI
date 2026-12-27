const express = require('express')
const router = express.Router()

const {
  registerUser,
  loginUser,
  updateProfile
} = require('../controllers/authController')

const { protect, adminOnly } = require('../middleware/authMiddleware')

// User registration
router.post('/register', registerUser)

// User login
router.post('/login', loginUser)

// Admin account update
router.put('/update-profile', protect, adminOnly, updateProfile)

module.exports = router