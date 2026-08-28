const AiAssistantService = require('../services/aiAssistantService');

// @desc    Process financial question with AI Financial Assistant
// @route   POST /api/ai/ask
// @access  Private
const askAssistant = async (req, res, next) => {
  try {
    const { question } = req.body;
    if (!question || question.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Please provide a question to ask the AI assistant',
      });
    }

    const response = await AiAssistantService.askQuestion(
      req.user._id,
      question.trim()
    );

    res.status(200).json({
      success: true,
      data: response,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  askAssistant,
};
