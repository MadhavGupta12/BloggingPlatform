const mongoose = require("mongoose");
const mongoosePaginate = require('mongoose-paginate-v2');

function slugify(text) {
  return text
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [200, "Title too long"]
    },
    content: {
      type: String,
      required: [true, "Content is required"]
    },
    category: {
      type: String,
      enum: ['Technology', 'Lifestyle', 'Travel', 'Food', 'Business', 'Health'],
      default: null
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      index: true
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    views: {
      type: Number,
      default: 0
    },
    likes: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    tags: [String]
  },
  {
    timestamps: true,
    toJSON: { virtuals: true, versionKey: false },
    toObject: { virtuals: true }
  }
);

// text index for searching
blogSchema.index({ title: "text", content: "text" });

// Add pagination plugin
blogSchema.plugin(mongoosePaginate);

// create unique slug before validation; append counter if necessary
blogSchema.pre("validate", async function (next) {
  if (!this.title) return next();

  const base = slugify(this.title);
  let candidate = base;
  let i = 0;

  // only check when new or title changed
  if (!this.isModified("title") && this.slug) return next();

  while (true) {
    const existing = await mongoose.models.Blog.findOne({ slug: candidate });
    if (!existing || existing._id.equals(this._id)) break;
    i += 1;
    candidate = `${base}-${i}`;
  }

  this.slug = candidate;
  next();
});

// cleaner JSON output
blogSchema.method("toJSON", function () {
  const obj = this.toObject();
  obj.id = obj._id;
  delete obj._id;
  return obj;
});

module.exports = mongoose.model("Blog", blogSchema);
