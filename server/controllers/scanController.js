
const mongoose = require('mongoose')
const { analyzeURL } = require('../services/aiService')
const Scan = require('../models/Scan')

// Analyze and save URL
const scanURL = async (req, res) => {
  try {
    const { url } = req.body || {}

    if (typeof url !== 'string' || !url.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid URL.'
      })
    }

    const cleanURL = url.trim()

    if (cleanURL.length > 2048) {
      return res.status(400).json({
        success: false,
        message: 'URL must not exceed 2048 characters.'
      })
    }

    let parsedURL

    try {
      parsedURL = new URL(cleanURL)
    } catch {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid URL.'
      })
    }

    if (
      !['http:', 'https:'].includes(parsedURL.protocol) ||
      !parsedURL.hostname
    ) {
      return res.status(400).json({
        success: false,
        message: 'Only valid HTTP and HTTPS URLs are supported.'
      })
    }

    const result = await analyzeURL(cleanURL)

    if (
      !result ||
      ![0, 1].includes(result.prediction) ||
      !['Phishing', 'Legitimate'].includes(result.risk) ||
      !Number.isFinite(result.confidence) ||
      result.confidence < 0 ||
      result.confidence > 100 ||
      (result.prediction === 0 && result.risk !== 'Phishing') ||
      (result.prediction === 1 && result.risk !== 'Legitimate')
    ) {
      throw new Error('Invalid AI analysis response.')
    }

    const savedScan = await Scan.create({
      user: req.user.id,
      url: cleanURL,
      prediction: result.prediction,
      risk: result.risk,
      confidence: result.confidence
    })

    return res.status(200).json({
      success: true,
      data: {
        id: savedScan._id,
        url: savedScan.url,
        prediction: savedScan.prediction,
        risk: savedScan.risk,
        confidence: savedScan.confidence,
        createdAt: savedScan.createdAt,
        message: result.message
      }
    })
  } catch (error) {
    console.error('Scan Error:', error.message)

    return res.status(503).json({
      success: false,
      message: 'Unable to complete or save URL analysis.'
    })
  }
}

// Get logged-in user's scan history
const getScanHistory = async (req, res) => {
  try {
    const scans = await Scan.find({
      user: req.user.id
    }).sort({ createdAt: -1 })

    return res.status(200).json({
      success: true,
      count: scans.length,
      data: scans
    })
  } catch (error) {
    console.error('History Error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve scan history.'
    })
  }
}

// Get logged-in user's scan statistics
const getScanStats = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.user.id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID.'
      })
    }

    const stats = await Scan.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(req.user.id)
        }
      },
      {
        $group: {
          _id: null,
          totalScans: { $sum: 1 },
          legitimateURLs: {
            $sum: {
              $cond: [{ $eq: ['$prediction', 1] }, 1, 0]
            }
          },
          phishingURLs: {
            $sum: {
              $cond: [{ $eq: ['$prediction', 0] }, 1, 0]
            }
          },
          averageConfidence: {
            $avg: '$confidence'
          }
        }
      }
    ])

    const result = stats[0] || {
      totalScans: 0,
      legitimateURLs: 0,
      phishingURLs: 0,
      averageConfidence: 0
    }

    return res.status(200).json({
      success: true,
      data: {
        totalScans: result.totalScans,
        legitimateURLs: result.legitimateURLs,
        phishingURLs: result.phishingURLs,
        averageConfidence: Number(
          (result.averageConfidence || 0).toFixed(2)
        )
      }
    })
  } catch (error) {
    console.error('Stats Error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve dashboard statistics.'
    })
  }
}

// Delete one scan belonging to the logged-in user
const deleteScan = async (req, res) => {
  try {
    const { id } = req.params

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid scan ID.'
      })
    }

    const deletedScan = await Scan.findOneAndDelete({
      _id: id,
      user: req.user.id
    })

    if (!deletedScan) {
      return res.status(404).json({
        success: false,
        message: 'Scan not found or you are not authorized to delete it.'
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Scan deleted successfully.'
    })
  } catch (error) {
    console.error('Delete Scan Error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to delete scan.'
    })
  }
}

module.exports = {
  scanURL,
  getScanHistory,
  getScanStats,
  deleteScan
}
