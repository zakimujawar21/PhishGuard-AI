
const express = require('express')
const cors = require('cors')
require('dotenv').config()

const connectDB = require('./config/db')
const authRoutes = require('./routes/authRoutes')
const scanRoutes = require('./routes/scanRoutes')
const adminRoutes = require('./routes/adminRoutes')
const learningRoutes = require('./routes/learningRoutes')
const { protect, adminOnly } = require('./middleware/authMiddleware')

const app = express()

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173'
}))

app.use(express.json())

// Authentication routes
app.use('/api/auth', authRoutes)

// URL scanning routes
app.use('/api/scan', scanRoutes)

// Admin routes
app.use('/api/admin', adminRoutes)

// Learning routes
app.use('/api/learning', learningRoutes)

// Backend status
app.get('/', (req, res) => {
  res.json({
    message: 'PhishGuard AI Backend is running!',
    status: 'Success'
  })
})

// Protected user route
app.get('/api/protected', protect, (req, res) => {
  res.json({
    message: 'Protected route accessed successfully!',
    user: req.user
  })
})

// Admin access test
app.get('/api/admin-check', protect, adminOnly, (req, res) => {
  res.json({
    message: 'Welcome Admin!'
  })
})

connectDB()


const PORT = process.env.PORT || 5000

const startServer = async () => {
  try {
    await connectDB()

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`)
    })
  } catch (error) {
    console.error('Failed to start server:', error.message)
    process.exit(1)
  }
}

startServer()
