
const express = require('express')
const router = express.Router()

const {
  scanURL,
  getScanHistory,
  getScanStats
} = require('../controllers/scanController')

const { protect } = require('../middleware/authMiddleware')

// Analyze URL
router.post('/', protect, scanURL)

// Dashboard statistics
router.get('/stats', protect, getScanStats)

// Scan history
router.get('/history', protect, getScanHistory)

module.exports = router
