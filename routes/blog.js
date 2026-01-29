const express = require('express');
const { body, validationResult } = require('express-validator');
const Blog = require('../models/Blog');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Get all blogs with pagination, search, and filtering
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 9;
    const search = req.query.search?.trim() || '';
    const category = req.query.category || '';

    let query = {};

    // Add search functionality - only use $text if search is not empty
    if (search && search.length > 0) {
      query.$text = { $search: search };
    }

    // Add category filter
    if (category) {
      query.category = category;
    }

    const result = await Blog.paginate(query, {
      page,
      limit,
      sort: { createdAt: -1 },
      populate: {
        path: 'author',
        select: 'name'
      }
    });

    res.json({
      blogs: result.docs,
      totalPages: result.totalPages,
      currentPage: result.page,
      totalBlogs: result.totalDocs
    });
  } catch (error) {
    console.error('Error fetching blogs:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single blog by ID
router.get('/:id', async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id).populate('author', 'name');
    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    // Increment view count
    blog.views += 1;
    await blog.save();

    res.json(blog);
  } catch (error) {
    console.error('Error fetching blog:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create new blog
router.post('/', protect, [
  body('title').trim().isLength({ min: 1, max: 200 }).withMessage('Title is required and must be less than 200 characters'),
  body('content').trim().isLength({ min: 1 }).withMessage('Content is required'),
  body('category').optional().isIn(['Technology', 'Lifestyle', 'Travel', 'Food', 'Business', 'Health']).withMessage('Invalid category')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const blog = new Blog({
      title: req.body.title,
      content: req.body.content,
      category: req.body.category || null,
      author: req.user.id
    });

    await blog.save();

    // Populate author info for response
    await blog.populate('author', 'name');

    res.status(201).json({
      message: 'Blog created successfully',
      blog
    });
  } catch (error) {
    if (error.code === 11000) {
      res.status(400).json({ message: 'A blog with this title already exists' });
    } else {
      console.error('Error creating blog:', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
});

// Update blog
router.put('/:id', protect, [
  body('title').trim().isLength({ min: 1, max: 200 }).withMessage('Title is required and must be less than 200 characters'),
  body('content').trim().isLength({ min: 1 }).withMessage('Content is required'),
  body('category').optional().isIn(['Technology', 'Lifestyle', 'Travel', 'Food', 'Business', 'Health']).withMessage('Invalid category')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    if (blog.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this blog' });
    }

    blog.title = req.body.title;
    blog.content = req.body.content;
    blog.category = req.body.category || null;

    await blog.save();

    res.json({
      message: 'Blog updated successfully',
      blog
    });
  } catch (error) {
    if (error.code === 11000) {
      res.status(400).json({ message: 'A blog with this title already exists' });
    } else {
      console.error('Error updating blog:', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
});

// Delete blog
router.delete('/:id', protect, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    if (blog.author.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this blog' });
    }

    await Blog.findByIdAndDelete(req.params.id);
    res.json({ message: 'Blog deleted successfully' });
  } catch (error) {
    console.error('Error deleting blog:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Like/Unlike blog
router.post('/:id/like', protect, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    const userId = req.user.id;
    const likeIndex = blog.likes.indexOf(userId);

    if (likeIndex > -1) {
      // Unlike
      blog.likes.splice(likeIndex, 1);
    } else {
      // Like
      blog.likes.push(userId);
    }

    await blog.save();

    res.json({
      message: likeIndex > -1 ? 'Blog unliked' : 'Blog liked',
      likesCount: blog.likes.length,
      isLiked: likeIndex === -1
    });
  } catch (error) {
    console.error('Error toggling like:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user's blogs
router.get('/user/:userId', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 9;
    const skip = (page - 1) * limit;

    const blogs = await Blog.find({ author: req.params.userId })
      .populate('author', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalBlogs = await Blog.countDocuments({ author: req.params.userId });
    const totalPages = Math.ceil(totalBlogs / limit);

    res.json({
      blogs,
      totalPages,
      currentPage: page,
      totalBlogs
    });
  } catch (error) {
    console.error('Error fetching user blogs:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
