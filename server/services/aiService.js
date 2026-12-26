
const axios = require('axios')

const AI_SERVICE_URL =
  process.env.AI_SERVICE_URL || 'http://127.0.0.1:5001'

const analyzeURL = async (url) => {
  try {
    const response = await axios.post(
      `${AI_SERVICE_URL}/predict`,
      { url },
      {
        timeout: 15000,
        headers: {
          'Content-Type': 'application/json'
        }
      }
    )

    const result = response.data

    // Validate AI response
    if (
      !result ||
      ![0, 1].includes(result.prediction) ||
      !['Phishing', 'Legitimate'].includes(result.risk) ||
      !Number.isFinite(result.confidence) ||
      result.confidence < 0 ||
      result.confidence > 100
    ) {
      throw new Error('Invalid response received from AI engine.')
    }

    // Ensure prediction and risk match
    const expectedRisk =
      result.prediction === 0 ? 'Phishing' : 'Legitimate'

    if (result.risk !== expectedRisk) {
      throw new Error('AI prediction and risk do not match.')
    }

    return {
      prediction: result.prediction,
      risk: result.risk,
      confidence: result.confidence,
      message: result.message || 'URL analysis completed.'
    }

  } catch (error) {
    console.error('AI Engine Error:', error.message)

    throw new Error('AI analysis service is unavailable.')
  }
}

module.exports = {
  analyzeURL
}
