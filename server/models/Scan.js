
const mongoose = require('mongoose')

const scanSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    url: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2048
    },

    prediction: {
      type: Number,
      enum: [0, 1],
      required: true
    },

    risk: {
      type: String,
      enum: ['Phishing', 'Legitimate'],
      required: true
    },

    confidence: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    }
  },
  {
    timestamps: true
  }
)

// Ensure risk matches prediction
scanSchema.pre('validate', function () {
  if (
    (this.prediction === 0 && this.risk !== 'Phishing') ||
    (this.prediction === 1 && this.risk !== 'Legitimate')
  ) {
    this.invalidate(
      'risk',
      'Risk must match the prediction value.'
    )
  }
})

// Improve user-specific scan history queries
scanSchema.index({ user: 1, createdAt: -1 })

module.exports = mongoose.model('Scan', scanSchema)
