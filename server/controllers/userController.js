import User from '../models/User.js';
import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import { createNotification } from '../utils/createNotification.js';

// @desc    Search users
// @route   GET /api/users/search
// @access  Private
export const searchUsers = async (req, res) => {
  const { q } = req.query;
  if (!q || q.trim().length < 1) {
    return res.status(200).json({ success: true, data: [] });
  }

  const queryStr = q.trim();
  const searchRegex = new RegExp(queryStr, 'i');

  const users = await User.find({
    $or: [{ username: searchRegex }, { bio: searchRegex }]
  })
    .select('username profilePicture bio followers')
    .limit(10);

  res.status(200).json({
    success: true,
    data: users
  });
};

// @desc    Get user profile
// @route   GET /api/users/:id
// @access  Public
export const getUserProfile = async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  res.status(200).json({
    success: true,
    data: user
  });
};

// @desc    Get user profile by username
// @route   GET /api/users/username/:username
// @access  Public
export const getUserByUsername = async (req, res) => {
  const user = await User.findOne({ username: req.params.username })
    .select('-password')
    .populate('followers', 'username profilePicture')
    .populate('following', 'username profilePicture');
    
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  res.status(200).json({
    success: true,
    data: user
  });
};

// @desc    Update user profile
// @route   PUT /api/users/:id
// @access  Private
export const updateUserProfile = async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  // Ensure user is updating their own profile
  if (user._id.toString() !== req.user.id) {
    res.status(401);
    throw new Error('Not authorized to update this profile');
  }

  const { bio } = req.body;

  if (req.files) {
    if (req.files.profilePicture?.[0]) {
      user.profilePicture = `/uploads/${req.files.profilePicture[0].filename}`;
    }
    if (req.files.coverPhoto?.[0]) {
      user.coverPhoto = `/uploads/${req.files.coverPhoto[0].filename}`;
    }
  } else if (req.file) {
    user.profilePicture = `/uploads/${req.file.filename}`;
  }

  user.bio = bio !== undefined ? bio : user.bio;

  const updatedUser = await user.save();

  res.status(200).json({
    success: true,
    data: updatedUser
  });
};

// @desc    Follow or Unfollow user
// @route   POST /api/users/:id/follow
// @access  Private
export const toggleFollow = async (req, res) => {
  const userToFollow = await User.findById(req.params.id);
  const currentUser = await User.findById(req.user.id);

  if (!userToFollow) {
    res.status(404);
    throw new Error('User not found');
  }

  if (userToFollow._id.toString() === currentUser._id.toString()) {
    res.status(400);
    throw new Error('You cannot follow yourself');
  }

  const isFollowing = currentUser.following.includes(userToFollow._id);

  if (isFollowing) {
    // Unfollow
    currentUser.following = currentUser.following.filter(
      id => id.toString() !== userToFollow._id.toString()
    );
    userToFollow.followers = userToFollow.followers.filter(
      id => id.toString() !== currentUser._id.toString()
    );
  } else {
    // Follow
    currentUser.following.push(userToFollow._id);
    userToFollow.followers.push(currentUser._id);
    await createNotification({ recipient: userToFollow._id, sender: currentUser._id, type: 'follow' });
  }

  await currentUser.save();
  await userToFollow.save();

  res.status(200).json({
    success: true,
    message: isFollowing ? 'Unfollowed successfully' : 'Followed successfully',
    data: {
      following: currentUser.following,
      followersCount: userToFollow.followers.length
    }
  });
};

// @desc    Get all posts by a user
// @route   GET /api/users/:id/posts
// @access  Public
export const getUserPosts = async (req, res) => {
  const user = await User.findOne({ $or: [{ _id: req.params.id }, { username: req.params.id }] });
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });

  const posts = await Post.find({ author: user._id })
    .sort({ createdAt: -1 })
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
    data: postsWithCounts
  });
};
