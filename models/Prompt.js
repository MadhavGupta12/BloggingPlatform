const mongoose = require("mongoose");

const promptSchema = new mongoose.Schema(
  {
    originalPrompt: {
      type: String,
      required: [true, "Original prompt is required"],
      trim: true,
      minlength: [10, "Prompt must be at least 10 characters"],
      maxlength: [5000, "Prompt must not exceed 5000 characters"]
    },
    enhancedPrompt: {
      type: String,
      required: [true, "Enhanced prompt is required"],
      trim: true
    },
    context: {
      type: String,
      trim: true,
      maxlength: [1000, "Context must not exceed 1000 characters"]
    },
    targetAudience: {
      type: String,
      enum: ["general", "technical", "creative", "business", "academic"],
      default: "general"
    },
    outputFormat: {
      type: String,
      enum: ["detailed", "concise", "structured", "conversational"],
      default: "detailed"
    },
    includeExamples: {
      type: Boolean,
      default: false
    },
    improvements: [{
      type: String
    }],
    analysis: {
      length: Number,
      wordCount: Number,
      clarity: Number,
      issues: [String],
      strengths: [String]
    },
    improvementScore: {
      type: Number,
      min: 0,
      max: 100
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false // Optional - can be used by anonymous users
    },
    ipAddress: {
      type: String,
      required: false
    },
    userAgent: {
      type: String,
      required: false
    },
    isPublic: {
      type: Boolean,
      default: false
    },
    usageCount: {
      type: Number,
      default: 0
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: false
    },
    feedback: {
      type: String,
      maxlength: [500, "Feedback must not exceed 500 characters"]
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes for performance
promptSchema.index({ userId: 1, createdAt: -1 });
promptSchema.index({ isPublic: 1, rating: -1 });
promptSchema.index({ targetAudience: 1, createdAt: -1 });
promptSchema.index({ createdAt: -1 });

// Virtual for character improvement
promptSchema.virtual("characterImprovement").get(function() {
  return this.enhancedPrompt.length - this.originalPrompt.length;
});

// Virtual for improvement percentage
promptSchema.virtual("improvementPercentage").get(function() {
  if (!this.analysis || !this.analysis.clarity) return 0;
  return Math.round(((this.improvementScore - this.analysis.clarity) / this.analysis.clarity) * 100);
});

// Static method to get popular prompts
promptSchema.statics.getPopularPrompts = async function(limit = 10) {
  return this.find({ isPublic: true })
    .sort({ usageCount: -1, rating: -1 })
    .limit(limit)
    .select("originalPrompt enhancedPrompt targetAudience improvementScore rating");
};

// Static method to get user's prompt history
promptSchema.statics.getUserHistory = async function(userId, limit = 20) {
  return this.find({ userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .select("-ipAddress -userAgent");
};

// Static method to get analytics
promptSchema.statics.getAnalytics = async function() {
  const totalPrompts = await this.countDocuments();
  const avgImprovementScore = await this.aggregate([
    { $group: { _id: null, avgScore: { $avg: "$improvementScore" } } }
  ]);
  
  const byAudience = await this.aggregate([
    { $group: { _id: "$targetAudience", count: { $sum: 1 } } },
    { $sort: { count: -1 } }
  ]);

  const byFormat = await this.aggregate([
    { $group: { _id: "$outputFormat", count: { $sum: 1 } } },
    { $sort: { count: -1 } }
  ]);

  return {
    totalPrompts,
    avgImprovementScore: avgImprovementScore[0]?.avgScore || 0,
    byAudience,
    byFormat
  };
};

// Instance method to increment usage count
promptSchema.methods.incrementUsage = async function() {
  this.usageCount += 1;
  return this.save();
};

// Instance method to add rating
promptSchema.methods.addRating = async function(rating, feedback = "") {
  this.rating = rating;
  if (feedback) {
    this.feedback = feedback;
  }
  return this.save();
};

// Pre-save middleware to sanitize data
promptSchema.pre("save", function(next) {
  // Remove any potential XSS attempts
  if (this.isModified("originalPrompt")) {
    this.originalPrompt = this.originalPrompt.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "");
  }
  if (this.isModified("enhancedPrompt")) {
    this.enhancedPrompt = this.enhancedPrompt.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "");
  }
  next();
});

const Prompt = mongoose.model("Prompt", promptSchema);

module.exports = Prompt;
