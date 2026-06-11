import Comment from '../models/Comment.js';
import Post from '../models/Post.js';
import { createNotification } from '../utils/createNotification.js';

// @desc    Add comment to a post
// @route   POST /api/comments/:postId
// @access  Private
export const addComment = async (req, res) => {
  const { text } = req.body;
  const { postId } = req.params;

  const post = await Post.findById(postId);

  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  const comment = await Comment.create({
    post: postId,
    author: req.user.id,
    text
  });

  await Post.findByIdAndUpdate(postId, { $inc: { commentsCount: 1 } });

  if (post.author.toString() !== req.user.id) {
    await createNotification({ recipient: post.author, sender: req.user.id, type: 'comment', post: post._id, text });
  }

  const populatedComment = await Comment.findById(comment._id).populate('author', 'username profilePicture');

  res.status(201).json({
    success: true,
    data: populatedComment
  });
};

// @desc    Delete comment
// @route   DELETE /api/comments/:commentId
// @access  Private
export const deleteComment = async (req, res) => {
  const comment = await Comment.findById(req.params.commentId).populate('post');

  if (!comment) {
    res.status(404);
    throw new Error('Comment not found');
  }

  // Make sure user is comment author
  if (comment.author.toString() !== req.user.id) {
    res.status(403);
    throw new Error('You can only delete your own comments');
  }

  await comment.deleteOne();
  
  // Statically decrement the field as requested safely
  await Post.findByIdAndUpdate(comment.post._id, { $inc: { commentsCount: -1 } });

  res.status(200).json({
    success: true,
    data: { _id: comment._id }
  });
};

// @desc    Like or unlike a comment
// @route   POST /api/comments/:commentId/like
// @access  Private
export const toggleLikeComment = async (req, res) => {
  const comment = await Comment.findById(req.params.commentId);

  if (!comment) {
    res.status(404);
    throw new Error('Comment not found');
  }

  const isLiked = comment.likes.includes(req.user.id);

  if (isLiked) {
    comment.likes = comment.likes.filter(userId => userId.toString() !== req.user.id);
  } else {
    comment.likes.push(req.user.id);
  }

  await comment.save();

  res.status(200).json({
    success: true,
    message: isLiked ? 'Comment unliked' : 'Comment liked',
    data: comment.likes
  });
};
