
const mongoose = require('mongoose')
const User = require('../models/User')
const Scan = require('../models/Scan')

// Get admin dashboard statistics
const getAdminStats = async (req, res) => {
  try {
    const [
      totalUsers,
      activeUsers,
      inactiveUsers,
      totalScans,
      phishingURLs,
      recentUsers,
      recentScans
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isActive: { $ne: false } }),
      User.countDocuments({ isActive: false }),
      Scan.countDocuments(),
      Scan.countDocuments({ prediction: 0 }),
      User.find()
        .select('name email role createdAt isActive')
        .sort({ createdAt: -1 })
        .limit(5),
      Scan.find()
        .select('url prediction confidence createdAt user')
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .limit(5)
    ])

    return res.status(200).json({
      success: true,
      data: {
        totalUsers,
        activeUsers,
        inactiveUsers,
        totalScans,
        phishingURLs,
        legitimateURLs: totalScans - phishingURLs,
        recentUsers,
        recentScans
      }
    })
  } catch (error) {
    console.error('Admin Stats Error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve admin statistics.'
    })
  }
}

// Get all users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('name email role isActive createdAt')
      .sort({ createdAt: -1 })

    return res.status(200).json({
      success: true,
      count: users.length,
      users
    })
  } catch (error) {
    console.error('Get Users Error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve users.'
    })
  }
}

// Activate or deactivate a user
const updateUserStatus = async (req, res) => {
  try {
    const { userId } = req.params
    const { isActive } = req.body

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID.'
      })
    }

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isActive must be true or false.'
      })
    }

    if (userId === req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You cannot change your own account status.'
      })
    }

    const user = await User.findById(userId)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      })
    }

    if (user.role === 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin account status cannot be changed here.'
      })
    }

    user.isActive = isActive
    await user.save()

    return res.status(200).json({
      success: true,
      message: isActive
        ? 'User account activated successfully.'
        : 'User account deactivated successfully.',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        isActive: user.isActive
      }
    })
  } catch (error) {
    console.error('Update User Status Error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to update user status.'
    })
  }
}

module.exports = {
  getAdminStats,
  getAllUsers,
  updateUserStatus
}
