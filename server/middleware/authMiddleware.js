
const jwt = require('jsonwebtoken')
const User = require('../models/User')

// Verify token and check account status
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        message: 'Not authorized. Token missing.'
      })
    }

    const token = authHeader.split(' ')[1]


    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET is missing from environment variables.')

      return res.status(500).json({
        message: 'Server authentication configuration error.'
      })
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    )

    const user = await User.findById(decoded.id)

    if (!user) {
      return res.status(401).json({
        message: 'Account not found.'
      })
    }

    if (user.isActive === false) {
      return res.status(403).json({
        message: 'Your account has been deactivated.'
      })
    }

    // Always use the current database role
    req.user = {
      id: user._id.toString(),
      role: user.role
    }

    next()
  } catch (error) {
    return res.status(401).json({
      message: 'Not authorized. Invalid token.'
    })
  }
}

// Allow admins only
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next()
  }

  return res.status(403).json({
    message: 'Access denied. Admin only.'
  })
}

module.exports = {
  protect,
  adminOnly
}
