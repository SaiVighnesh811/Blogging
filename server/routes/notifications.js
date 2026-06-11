import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import Notification from '../models/Notification.js';

const router = express.Router();

router.get('/', protect, async (req, res) => {
  const notifications = await Notification.find({ recipient: req.user.id })
    .sort({ createdAt: -1 })
    .limit(30)
    .populate('sender', 'username profilePicture')
    .populate('post', 'title');
  res.json({ success: true, data: notifications });
});

router.put('/read', protect, async (req, res) => {
  await Notification.updateMany({ recipient: req.user.id, read: false }, { read: true });
  res.json({ success: true });
});

router.delete('/:id', protect, async (req, res) => {
  const notification = await Notification.findById(req.params.id);
  if (!notification || notification.recipient.toString() !== req.user.id) {
    return res.status(401).json({ success: false, message: 'Not authorized' });
  }
  await notification.deleteOne();
  res.json({ success: true });
});

export default router;
