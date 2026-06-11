import Notification from '../models/Notification.js';

export const createNotification = async ({ recipient, sender, type, post, text }) => {
  try {
    if (recipient.toString() === sender.toString()) return; // No self-notifications

    await Notification.create({ 
      recipient, 
      sender, 
      type, 
      post: post || null, 
      text: text || '' 
    });
  } catch (e) { 
    console.error('Notification error:', e); 
  }
};
