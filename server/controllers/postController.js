import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import { createNotification } from '../utils/createNotification.js';

// @desc    Get all posts (paginated)
// @route   GET /api/posts
// @access  Public
export const getPosts = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const startIndex = (page - 1) * limit;

  const count = await Post.countDocuments();
  
  const posts = await Post.find()
    .sort({ createdAt: -1 })
    .skip(startIndex)
    .limit(limit)
    .populate('author', 'username profilePicture');

  const postsWithCounts = await Promise.all(
    posts.map(async (post) => {
      const commentsCount = await Comment.countDocuments({ post: post._id });
      const postObj = post.toObject();
      postObj.commentsCount = commentsCount;
      return postObj;
    })
  );

  res.status(200).json({
    success: true,
    count: posts.length,
    pagination: {
      total: count,
      page,
      pages: Math.ceil(count / limit)
    },
    data: postsWithCounts
  });
};

// @desc    Get single post with comments
// @route   GET /api/posts/:id
// @access  Public
export const getPostById = async (req, res) => {
  const post = await Post.findById(req.params.id)
    .populate('author', 'username profilePicture bio')
    .populate('likes', 'username profilePicture');

  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  // Fetch comments for this post
  const comments = await Comment.find({ post: post._id })
    .sort({ createdAt: -1 })
    .populate('author', 'username profilePicture');

  res.status(200).json({
    success: true,
    data: {
      post,
      comments
    }
  });
};

// @desc    Create new post
// @route   POST /api/posts
// @access  Private
export const createPost = async (req, res) => {
  const { title, content, tags } = req.body;
  let image = null;

  if (req.file) {
    image = `/uploads/${req.file.filename}`;
  }

  let tagArray = [];
  if (tags) {
    if (typeof tags === 'string') {
      try {
        const parsed = JSON.parse(tags);
        if (Array.isArray(parsed)) tagArray = parsed;
        else tagArray = tags.split(',').map(tag => tag.trim());
      } catch {
        tagArray = tags.split(',').map(tag => tag.trim());
      }
    } else if (Array.isArray(tags)) {
      tagArray = tags;
    }
  }

  const post = await Post.create({
    author: req.user._id,
    title,
    content,
    image,
    tags: tagArray
  });

  const populatedPost = await post.populate('author', 'username profilePicture');

  res.status(201).json({
    success: true,
    data: populatedPost
  });
};

// @desc    Update post
// @route   PUT /api/posts/:id
// @access  Private
export const updatePost = async (req, res) => {
  const post = await Post.findById(req.params.id);

  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  // Make sure user is post author
  if (post.author.toString() !== req.user.id) {
    res.status(401);
    throw new Error('User not authorized to update this post');
  }

  const { title, content, tags } = req.body;
  let updatedData = { title, content };

  if (req.file) {
    updatedData.image = `/uploads/${req.file.filename}`;
  }

  if (tags) {
    updatedData.tags = tags.split(',').map(tag => tag.trim());
  }

  const updatedPost = await Post.findByIdAndUpdate(req.params.id, updatedData, {
    new: true,
    runValidators: true
  }).populate('author', 'username profilePicture');

  res.status(200).json({
    success: true,
    data: updatedPost
  });
};

// @desc    Delete post
// @route   DELETE /api/posts/:id
// @access  Private
export const deletePost = async (req, res) => {
  const post = await Post.findById(req.params.id);

  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  // Make sure user is post author
  if (post.author.toString() !== req.user.id) {
    res.status(401);
    throw new Error('User not authorized to delete this post');
  }

  await post.deleteOne();
  // We could also delete associated comments here

  res.status(200).json({
    success: true,
    data: {}
  });
};

// @desc    Like or unlike a post
// @route   POST /api/posts/:id/like
// @access  Private
export const toggleLikePost = async (req, res) => {
  const post = await Post.findById(req.params.id);

  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  const isLiked = post.likes.includes(req.user.id);

  if (isLiked) {
    post.likes = post.likes.filter(userId => userId.toString() !== req.user.id);
  } else {
    post.likes.push(req.user.id);
    if (post.author.toString() !== req.user.id) {
      await createNotification({ recipient: post.author, sender: req.user.id, type: 'like', post: post._id });
    }
  }

  await post.save();

  res.status(200).json({
    success: true,
    message: isLiked ? 'Post unliked' : 'Post liked',
    data: post.likes
  });
};

// @desc    Fix comment counts for all posts (one-time migration)
// @route   GET /api/posts/fix-counts
// @access  Public (or could be Admin only, leaving Public for manual quick fix)
export const fixCommentCounts = async (req, res) => {
  const posts = await Post.find();
  
  for (const post of posts) {
    const actualCount = await Comment.countDocuments({ post: post._id });
    post.commentsCount = actualCount;
    await post.save();
  }

  res.status(200).json({
    success: true,
    message: `Successfully synchronized comment counts for ${posts.length} posts.`
  });
};
