const express = require("express");
const router = express.Router();
const { body, validationResult } = require("express-validator");
const rateLimit = require("express-rate-limit");
const { protect } = require("../middleware/auth");
const Prompt = require("../models/Prompt");

// Rate limiting for prompt enhancement (more restrictive due to AI processing)
const promptLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 requests per windowMs
  message: "Too many prompt enhancement requests, please try again later"
});

/**
 * @route   POST /api/prompts/enhance
 * @desc    Enhance a user prompt to make it more effective
 * @access  Public (with rate limiting)
 */
router.post(
  "/enhance",
  promptLimiter,
  [
    body("prompt")
      .trim()
      .notEmpty()
      .withMessage("Prompt is required")
      .isLength({ min: 10, max: 5000 })
      .withMessage("Prompt must be between 10 and 5000 characters"),
    body("context")
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage("Context must not exceed 1000 characters"),
    body("targetAudience")
      .optional()
      .trim()
      .isIn(["general", "technical", "creative", "business", "academic"])
      .withMessage("Invalid target audience"),
    body("outputFormat")
      .optional()
      .trim()
      .isIn(["detailed", "concise", "structured", "conversational"])
      .withMessage("Invalid output format"),
    body("includeExamples")
      .optional()
      .isBoolean()
      .withMessage("includeExamples must be a boolean")
  ],
  async (req, res, next) => {
    try {
      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          status: "error",
          errors: errors.array()
        });
      }

      const {
        prompt,
        context = "",
        targetAudience = "general",
        outputFormat = "detailed",
        includeExamples = false
      } = req.body;

      // Enhance the prompt
      const enhancedPrompt = await enhancePrompt({
        prompt,
        context,
        targetAudience,
        outputFormat,
        includeExamples
      });

      // Save to database
      const promptDoc = new Prompt({
        originalPrompt: prompt,
        enhancedPrompt: enhancedPrompt.text,
        context,
        targetAudience,
        outputFormat,
        includeExamples,
        improvements: enhancedPrompt.improvements,
        analysis: enhancedPrompt.analysis,
        improvementScore: enhancedPrompt.score,
        userId: req.user?._id, // If authenticated
        ipAddress: req.ip,
        userAgent: req.get("user-agent")
      });

      await promptDoc.save();

      res.status(200).json({
        status: "success",
        data: {
          id: promptDoc._id,
          original: prompt,
          enhanced: enhancedPrompt.text,
          improvements: enhancedPrompt.improvements,
          analysis: enhancedPrompt.analysis,
          improvementScore: enhancedPrompt.score,
          metadata: {
            targetAudience,
            outputFormat,
            includeExamples,
            enhancedAt: new Date().toISOString()
          }
        }
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   POST /api/prompts/analyze
 * @desc    Analyze a prompt and provide suggestions without enhancement
 * @access  Public (with rate limiting)
 */
router.post(
  "/analyze",
  promptLimiter,
  [
    body("prompt")
      .trim()
      .notEmpty()
      .withMessage("Prompt is required")
      .isLength({ min: 10, max: 5000 })
      .withMessage("Prompt must be between 10 and 5000 characters")
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          status: "error",
          errors: errors.array()
        });
      }

      const { prompt } = req.body;

      // Analyze the prompt
      const analysis = analyzePrompt(prompt);

      res.status(200).json({
        status: "success",
        data: {
          prompt,
          analysis
        }
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   GET /api/prompts/history
 * @desc    Get user's prompt enhancement history
 * @access  Private
 */
router.get("/history", protect, async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const prompts = await Prompt.getUserHistory(req.user._id, limit);

    res.status(200).json({
      status: "success",
      results: prompts.length,
      data: { prompts }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/prompts/popular
 * @desc    Get popular public prompts
 * @access  Public
 */
router.get("/popular", async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const prompts = await Prompt.getPopularPrompts(limit);

    res.status(200).json({
      status: "success",
      results: prompts.length,
      data: { prompts }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/prompts/analytics
 * @desc    Get prompt enhancement analytics
 * @access  Public
 */
router.get("/analytics", async (req, res, next) => {
  try {
    const analytics = await Prompt.getAnalytics();

    res.status(200).json({
      status: "success",
      data: { analytics }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/prompts/:id/rate
 * @desc    Rate a prompt enhancement
 * @access  Public
 */
router.post(
  "/:id/rate",
  [
    body("rating")
      .isInt({ min: 1, max: 5 })
      .withMessage("Rating must be between 1 and 5"),
    body("feedback")
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage("Feedback must not exceed 500 characters")
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          status: "error",
          errors: errors.array()
        });
      }

      const { rating, feedback } = req.body;
      const prompt = await Prompt.findById(req.params.id);

      if (!prompt) {
        return res.status(404).json({
          status: "error",
          message: "Prompt not found"
        });
      }

      await prompt.addRating(rating, feedback);

      res.status(200).json({
        status: "success",
        data: {
          rating: prompt.rating,
          feedback: prompt.feedback
        }
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   GET /api/prompts/:id
 * @desc    Get a specific prompt by ID
 * @access  Public
 */
router.get("/:id", async (req, res, next) => {
  try {
    const prompt = await Prompt.findById(req.params.id);

    if (!prompt) {
      return res.status(404).json({
        status: "error",
        message: "Prompt not found"
      });
    }

    // Increment usage count
    await prompt.incrementUsage();

    res.status(200).json({
      status: "success",
      data: { prompt }
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Core function to enhance prompts
 */
async function enhancePrompt(options) {
  const { prompt, context, targetAudience, outputFormat, includeExamples } = options;

  // Analyze the original prompt
  const analysis = analyzePrompt(prompt);

  // Build enhancement based on analysis and options
  let enhanced = "";
  const improvements = [];

  // Add context if provided
  if (context) {
    enhanced += `**Context:** ${context}\n\n`;
    improvements.push("Added contextual information");
  }

  // Add role/perspective based on target audience
  const rolePrefix = getRolePrefix(targetAudience);
  if (rolePrefix) {
    enhanced += `${rolePrefix}\n\n`;
    improvements.push(`Specified ${targetAudience} perspective`);
  }

  // Enhance the core prompt
  enhanced += `**Task:** ${enhanceCore(prompt, analysis)}\n\n`;
  if (analysis.issues.length > 0) {
    improvements.push("Clarified ambiguous instructions");
  }

  // Add specific requirements based on analysis
  const requirements = generateRequirements(prompt, analysis, outputFormat);
  if (requirements.length > 0) {
    enhanced += `**Requirements:**\n${requirements.map(r => `- ${r}`).join("\n")}\n\n`;
    improvements.push("Added specific requirements and constraints");
  }

  // Add output format specifications
  const formatSpec = getFormatSpecification(outputFormat);
  if (formatSpec) {
    enhanced += `**Output Format:** ${formatSpec}\n\n`;
    improvements.push("Specified desired output format");
  }

  // Add examples if requested
  if (includeExamples) {
    const examples = generateExamples(prompt, analysis);
    if (examples) {
      enhanced += `**Examples:**\n${examples}\n\n`;
      improvements.push("Included relevant examples");
    }
  }

  // Add quality criteria
  const qualityCriteria = generateQualityCriteria(targetAudience, outputFormat);
  if (qualityCriteria.length > 0) {
    enhanced += `**Quality Criteria:**\n${qualityCriteria.map(c => `- ${c}`).join("\n")}\n`;
    improvements.push("Defined quality criteria for evaluation");
  }

  return {
    text: enhanced.trim(),
    improvements,
    analysis,
    score: calculateImprovementScore(analysis, improvements)
  };
}

/**
 * Analyze prompt for issues and opportunities
 */
function analyzePrompt(prompt) {
  const analysis = {
    length: prompt.length,
    wordCount: prompt.split(/\s+/).length,
    hasQuestions: /\?/.test(prompt),
    hasSpecifics: /\b(specific|exactly|must|should|need to)\b/i.test(prompt),
    hasConstraints: /\b(within|limit|maximum|minimum|between)\b/i.test(prompt),
    hasFormat: /\b(format|structure|style|template)\b/i.test(prompt),
    hasExamples: /\b(example|such as|like|e\.g\.|for instance)\b/i.test(prompt),
    clarity: 0,
    issues: [],
    strengths: []
  };

  // Identify issues
  if (analysis.wordCount < 10) {
    analysis.issues.push("Too brief - lacks detail");
  }
  if (!analysis.hasSpecifics) {
    analysis.issues.push("Missing specific requirements");
  }
  if (!analysis.hasConstraints) {
    analysis.issues.push("No constraints or parameters defined");
  }
  if (!analysis.hasFormat) {
    analysis.issues.push("Output format not specified");
  }

  // Identify strengths
  if (analysis.hasQuestions) {
    analysis.strengths.push("Contains clarifying questions");
  }
  if (analysis.hasExamples) {
    analysis.strengths.push("Includes examples");
  }
  if (analysis.hasSpecifics) {
    analysis.strengths.push("Has specific requirements");
  }

  // Calculate clarity score (0-100)
  analysis.clarity = Math.min(100, 
    (analysis.hasSpecifics ? 25 : 0) +
    (analysis.hasConstraints ? 25 : 0) +
    (analysis.hasFormat ? 25 : 0) +
    (analysis.wordCount > 20 ? 25 : analysis.wordCount)
  );

  return analysis;
}

/**
 * Get role prefix based on target audience
 */
function getRolePrefix(targetAudience) {
  const prefixes = {
    technical: "You are a technical expert tasked with providing detailed, accurate technical information.",
    creative: "You are a creative professional helping to generate innovative and imaginative content.",
    business: "You are a business consultant providing strategic and actionable business insights.",
    academic: "You are an academic researcher providing well-researched, scholarly information.",
    general: null
  };
  return prefixes[targetAudience];
}

/**
 * Enhance the core prompt text
 */
function enhanceCore(prompt, analysis) {
  let enhanced = prompt;

  // Make it more specific if too vague
  if (analysis.wordCount < 15) {
    enhanced = `${enhanced} Provide a comprehensive response that includes relevant details, context, and actionable information.`;
  }

  // Add clarity if ambiguous
  if (!analysis.hasSpecifics) {
    enhanced = `${enhanced} Be specific and detailed in your response.`;
  }

  return enhanced;
}

/**
 * Generate requirements based on analysis
 */
function generateRequirements(prompt, analysis, outputFormat) {
  const requirements = [];

  if (!analysis.hasSpecifics) {
    requirements.push("Include specific details and concrete examples");
  }

  if (!analysis.hasConstraints) {
    requirements.push("Consider practical constraints and limitations");
  }

  if (outputFormat === "structured") {
    requirements.push("Organize information in a clear, logical structure");
    requirements.push("Use headings, bullet points, or numbered lists where appropriate");
  }

  if (outputFormat === "detailed") {
    requirements.push("Provide comprehensive explanations");
    requirements.push("Include relevant background information");
  }

  if (outputFormat === "concise") {
    requirements.push("Be brief and to the point");
    requirements.push("Focus on key information only");
  }

  return requirements;
}

/**
 * Get format specification
 */
function getFormatSpecification(outputFormat) {
  const formats = {
    detailed: "Provide a comprehensive, well-explained response with multiple paragraphs and thorough coverage of the topic.",
    concise: "Provide a brief, focused response that gets straight to the point without unnecessary elaboration.",
    structured: "Organize the response with clear sections, headings, and bullet points for easy scanning and comprehension.",
    conversational: "Write in a natural, conversational tone as if explaining to a colleague or friend."
  };
  return formats[outputFormat];
}

/**
 * Generate examples based on prompt
 */
function generateExamples(prompt, analysis) {
  if (analysis.hasExamples) {
    return null; // Already has examples
  }

  return "Provide concrete examples to illustrate key points and make the information more actionable.";
}

/**
 * Generate quality criteria
 */
function generateQualityCriteria(targetAudience, outputFormat) {
  const criteria = ["Accuracy and correctness of information"];

  if (targetAudience === "technical") {
    criteria.push("Technical precision and proper terminology");
    criteria.push("Include relevant technical details and specifications");
  } else if (targetAudience === "creative") {
    criteria.push("Originality and creative thinking");
    criteria.push("Engaging and inspiring presentation");
  } else if (targetAudience === "business") {
    criteria.push("Practical applicability and ROI considerations");
    criteria.push("Strategic alignment with business goals");
  } else if (targetAudience === "academic") {
    criteria.push("Scholarly rigor and proper citations");
    criteria.push("Theoretical foundation and research-based insights");
  }

  if (outputFormat === "detailed") {
    criteria.push("Comprehensive coverage of the topic");
  } else if (outputFormat === "concise") {
    criteria.push("Brevity without sacrificing essential information");
  }

  criteria.push("Clear and understandable language");
  criteria.push("Actionable and useful information");

  return criteria;
}

/**
 * Calculate improvement score
 */
function calculateImprovementScore(analysis, improvements) {
  const baseScore = analysis.clarity;
  const improvementBonus = improvements.length * 10;
  return Math.min(100, baseScore + improvementBonus);
}

module.exports = router;
