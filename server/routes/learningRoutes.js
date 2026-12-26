
const express = require('express')
const router = express.Router()
const mongoose = require('mongoose')

const User = require('../models/User')
const { protect } = require('../middleware/authMiddleware')

// Get completed lessons
router.get('/progress', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
      .select('completedLessons')

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      })
    }

    return res.status(200).json({
      success: true,
      completedLessons: user.completedLessons
    })
  } catch (error) {
    console.error('Get Learning Progress Error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch learning progress.'
    })
  }
})

// Update completed lessons
router.put('/progress', protect, async (req, res) => {
  try {
    const { completedLessons } = req.body

    if (
      !Array.isArray(completedLessons) ||
      !completedLessons.every(
        id => Number.isInteger(id) && id >= 1 && id <= 4
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid lesson progress.'
      })
    }

    if (!mongoose.Types.ObjectId.isValid(req.user.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID.'
      })
    }

    const uniqueLessons = [...new Set(completedLessons)]

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { completedLessons: uniqueLessons },
      {
        new: true,
        runValidators: true
      }
    ).select('completedLessons')

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Learning progress saved successfully.',
      completedLessons: user.completedLessons
    })
  } catch (error) {
    console.error('Update Learning Progress Error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to save learning progress.'
    })
  }
})

module.exports = router
