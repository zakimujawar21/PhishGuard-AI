
const User = require('../models/User')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

// REGISTER USER
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: 'Please fill all required fields.'
      })
    }

    const normalizedName = name.trim()
    const normalizedEmail = email.trim().toLowerCase()
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({
        message: 'Please enter a valid email address.'
      })
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters.'
      })
    }

    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET is missing.')
      return res.status(500).json({
        message: 'Server authentication configuration error.'
      })
    }

    const existingUser = await User.findOne({
      email: normalizedEmail
    })

    if (existingUser) {
      return res.status(400).json({
        message: 'User already exists.'
      })
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const user = await User.create({
      name: normalizedName,
      email: normalizedEmail,
      password: hashedPassword,
      role: 'user',
      isActive: true
    })

    return res.status(201).json({
      message: 'Registration successful',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    })
  } catch (error) {
    console.error('Registration error:', error.message)

    if (error.code === 11000) {
      return res.status(400).json({
        message: 'User already exists.'
      })
    }

    return res.status(500).json({
      message: 'Registration failed.'
    })
  }
}

// LOGIN USER
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body

    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: 'Please enter email and password.'
      })
    }

    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET is missing.')
      return res.status(500).json({
        message: 'Server authentication configuration error.'
      })
    }

    const normalizedEmail = email.trim().toLowerCase()

    const user = await User.findOne({
      email: normalizedEmail
    })

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password.'
      })
    }

    if (user.isActive === false) {
      return res.status(403).json({
        message: 'Your account has been deactivated. Contact the administrator.'
      })
    }

    const isMatch = await bcrypt.compare(password, user.password)

    if (!isMatch) {
      return res.status(401).json({
        message: 'Invalid email or password.'
      })
    }

    const token = jwt.sign(
      {
        id: user._id.toString(),
        role: user.role
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '1d'
      }
    )

    return res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    })
  } catch (error) {
    console.error('Login error:', error.message)

    return res.status(500).json({
      message: 'Login failed.'
    })
  }
}

// UPDATE ADMIN PROFILE
const updateProfile = async (req, res) => {
  try {
    const {
      currentPassword,
      newName,
      newEmail,
      newPassword
    } = req.body

    if (
      typeof currentPassword !== 'string' ||
      !currentPassword ||
      (newName !== undefined && typeof newName !== 'string') ||
      (newEmail !== undefined && typeof newEmail !== 'string') ||
      (newPassword !== undefined && typeof newPassword !== 'string')
    ) {
      return res.status(400).json({
        message: 'Invalid account update details.'
      })
    }

    const nameProvided = newName?.trim()
    const emailProvided = newEmail?.trim()
    const passwordProvided = Boolean(newPassword)

    if (!nameProvided && !emailProvided && !passwordProvided) {
      return res.status(400).json({
        message: 'Enter a new name, email or password.'
      })
    }

    if (nameProvided && nameProvided.length < 2) {
      return res.status(400).json({
        message: 'Name must be at least 2 characters.'
      })
    }

    if (emailProvided) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

      if (!emailRegex.test(emailProvided)) {
        return res.status(400).json({
          message: 'Please enter a valid email address.'
        })
      }
    }

    if (passwordProvided && newPassword.length < 8) {
      return res.status(400).json({
        message: 'New password must be at least 8 characters.'
      })
    }

    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET is missing.')
      return res.status(500).json({
        message: 'Server authentication configuration error.'
      })
    }

    const user = await User.findById(req.user.id)

    if (!user || user.role !== 'admin' || user.isActive === false) {
      return res.status(403).json({
        message: 'Admin account not found or inactive.'
      })
    }

    const isMatch = await bcrypt.compare(
      currentPassword,
      user.password
    )

    if (!isMatch) {
      return res.status(401).json({
        message: 'Current password is incorrect.'
      })
    }

    if (emailProvided) {
      const normalizedEmail = emailProvided.toLowerCase()

      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: user._id }
      })

      if (existingUser) {
        return res.status(400).json({
          message: 'This email is already registered.'
        })
      }

      user.email = normalizedEmail
    }

    if (nameProvided) {
      user.name = nameProvided
    }

    if (passwordProvided) {
      user.password = await bcrypt.hash(newPassword, 12)
    }

    await user.save()

    const token = jwt.sign(
      {
        id: user._id.toString(),
        role: user.role
      },
      process.env.JWT_SECRET,
      {
        expiresIn: '1d'
      }
    )

    return res.status(200).json({
      message: 'Admin account updated successfully.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    })
  } catch (error) {
    console.error('Profile update error:', error.message)

    if (error.code === 11000) {
      return res.status(400).json({
        message: 'This email is already registered.'
      })
    }

    return res.status(500).json({
      message: 'Account update failed.'
    })
  }
}

module.exports = {
  registerUser,
  loginUser,
  updateProfile
}
