import express from 'express';
import {
  searchUsers,
  getUserProfile,
  getUserByUsername,
  updateUserProfile,
  toggleFollow,
  getUserPosts
} from '../controllers/userController.js';
import {
  updateSettingsProfile,
  updateSettingsAvatar,
  updateSettingsPassword,
  deleteSettingsAccount
} from '../controllers/settingsController.js';
import { protect } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.put('/settings/profile', protect, updateSettingsProfile);
router.put('/settings/avatar', protect, upload.single('profilePicture'), updateSettingsAvatar);
router.put('/settings/password', protect, updateSettingsPassword);
router.delete('/settings/account', protect, deleteSettingsAccount);

router.get('/search', protect, searchUsers);
router.get('/username/:username', getUserByUsername);
router.get('/:id', getUserProfile);
router.put('/:id', protect, upload.fields([{ name: 'profilePicture', maxCount: 1 }, { name: 'coverPhoto', maxCount: 1 }]), updateUserProfile);
router.post('/:id/follow', protect, toggleFollow);
router.get('/:id/posts', getUserPosts);

export default router;
