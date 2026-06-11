import User from '../models/User.js';
import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import Notification from '../models/Notification.js';

// @desc    Update Settings Profile
// @route   PUT /api/users/settings/profile
// @access  Private
export const updateSettingsProfile = async (req, res) => {
  const { username, bio } = req.body;
  const user = await User.findById(req.user.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  if (username && username !== user.username) {
    const existing = await User.findOne({ username });
    if (existing) {
      res.status(400);
      throw new Error('Username is already taken');
    }
    user.username = username;
  }

  if (bio !== undefined) user.bio = bio;

  const updatedUser = await user.save();
  res.status(200).json({ success: true, data: updatedUser });
};

// @desc    Update Settings Avatar
// @route   PUT /api/users/settings/avatar
// @access  Private
export const updateSettingsAvatar = async (req, res) => {
  const user = await User.findById(req.user.id);
  
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  if (req.file) {
    user.profilePicture = `/uploads/${req.file.filename}`;
  } else {
    res.status(400);
    throw new Error('No image provided');
  }

  const updatedUser = await user.save();
  res.status(200).json({ success: true, data: updatedUser });
};

// @desc    Update Settings Password
// @route   PUT /api/users/settings/password
// @access  Private
export const updateSettingsPassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  
  // Need to include .select('+password') because it is normally hidden
  const user = await User.findById(req.user.id).select('+password');

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  if (!(await user.matchPassword(currentPassword))) {
    res.status(400);
    throw new Error('Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({ success: true, message: 'Password updated successfully' });
};

// @desc    Delete Settings Account
// @route   DELETE /api/users/settings/account
// @access  Private
export const deleteSettingsAccount = async (req, res) => {
  const { username } = req.body;
  const user = await User.findById(req.user.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  if (user.username !== username) {
    res.status(400);
    throw new Error('Username confirmation does not match');
  }

  await Post.deleteMany({ author: user._id });
  await Comment.deleteMany({ author: user._id });
  await Notification.deleteMany({ $or: [{ recipient: user._id }, { sender: user._id }] });
  await user.deleteOne();

  res.status(200).json({ success: true, message: 'Account permanently deleted' });
};
