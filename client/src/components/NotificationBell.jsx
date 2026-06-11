import { useState, useEffect, useContext, useRef } from 'react';
import { AuthContext } from '../context/AuthContext';
import axiosInstance from '../api/axiosInstance';
import { Bell, BellOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import Avatar from './Avatar';

const NotificationBell = () => {
  const { user } = useContext(AuthContext);
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!user) return;
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [user]);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await axiosInstance.get('/notifications');
      setNotifications(res.data.data);
    } catch (err) {
      console.error('Failed to fetch notifications', err);
    }
  };

  const markAllRead = async () => {
    try {
      await axiosInstance.put('/notifications/read');
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (err) {
      console.error('Failed to mark all as read', err);
    }
  };

  const handleNotificationClick = (n) => {
    setIsOpen(false);
    if (!n.read) {
      setNotifications(prev => prev.map(old => old._id === n._id ? { ...old, read: true } : old));
    }
    if (n.post) {
      navigate(`/posts/${n.post._id}`);
    } else if (n.sender) {
      navigate(`/profile/${n.sender.username}`);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  if (!user) return null;

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="text-gray-400 hover:text-purple-600 transition-colors relative mt-1 focus:outline-none"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center border border-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute right-0 mt-3 w-80 sm:w-96 bg-white border border-[#E5E3FF] rounded-2xl shadow-xl overflow-hidden z-50 flex flex-col"
          >
            <div className="flex justify-between items-center p-4 border-b border-[#E5E3FF] bg-[#F8F7FF]">
              <h3 className="font-heading font-bold text-dark flex items-center gap-2">
                Notifications
              </h3>
              {unreadCount > 0 && (
                <button 
                  onClick={markAllRead} 
                  className="text-xs font-semibold text-primary hover:text-purple-700 hover:underline"
                >
                  Mark all read
                </button>
              )}
            </div>

            <div className="max-h-96 overflow-y-auto">
              {notifications.length === 0 && (
                <div className="p-8 text-center text-gray-400 flex flex-col items-center justify-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-brand-50 flex items-center justify-center">
                    <BellOff className="w-5 h-5 text-purple-300" />
                  </div>
                  <p className="text-sm">No notifications yet</p>
                </div>
              )}

              {notifications.map(n => (
                <div 
                  key={n._id} 
                  onClick={() => handleNotificationClick(n)}
                  className={`p-4 border-b border-[#E5E3FF]/50 hover:bg-[#F8F7FF] cursor-pointer transition-colors relative flex gap-3 ${!n.read ? 'bg-purple-50/50' : 'bg-white'}`}
                >
                  {!n.read && <div className="absolute top-1/2 -translate-y-1/2 left-2 w-1.5 h-1.5 bg-primary rounded-full"></div>}
                  
                  <Avatar src={n.sender?.profilePicture} username={n.sender?.username} size="md" className={!n.read ? 'ml-3' : ''} />
                  
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-dark leading-snug">
                      <span className="font-semibold">{n.sender?.username}</span>{' '}
                      {n.type === 'like' && 'liked your post ❤️'}
                      {n.type === 'comment' && 'commented on your post 💬'}
                      {n.type === 'follow' && 'started following you 👥'}
                    </p>
                    
                    {n.post?.title && n.type !== 'comment' && (
                      <p className="text-xs text-gray-500 mt-1 line-clamp-1 italic">
                        "{n.post.title}"
                      </p>
                    )}

                    {n.text && n.type === 'comment' && (
                      <p className="text-xs text-gray-600 mt-1 line-clamp-2 bg-brand-50 p-2 rounded-lg border border-purple-100">
                        "{n.text}"
                      </p>
                    )}
                    
                    <p className="text-[10px] text-gray-400 mt-1 font-medium tracking-wide">
                      {formatDistanceToNow(new Date(n.createdAt))} ago
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationBell;
