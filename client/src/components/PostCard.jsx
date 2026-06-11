import { Link } from 'react-router-dom';
import Avatar from './Avatar';
import { Heart, MessageCircle, Bookmark } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { motion } from 'framer-motion';
import { useState } from 'react';
import toast from 'react-hot-toast';
import axiosInstance from '../api/axiosInstance';

const PostCard = ({ post }) => {
  const [likes, setLikes] = useState(post.likes?.length || 0);
  const [isLiked, setIsLiked] = useState(false);

  const handleLike = async () => {
    const wasLiked = isLiked;
    setIsLiked(!wasLiked);
    setLikes(wasLiked ? likes - 1 : likes + 1);

    try {
      await axiosInstance.post(`/posts/${post._id}/like`);
      if (!wasLiked) toast('Liked! ❤️', { icon: '❤️' });
    } catch {
      setIsLiked(wasLiked);
      setLikes(wasLiked ? likes + 1 : likes - 1);
    }
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card-light hover:shadow-md hover:border-purple-200 transition-all duration-300 overflow-hidden group"
    >
      <div className="p-5">
        {/* Author row */}
        <div className="flex items-center gap-3 mb-4">
          <Link to={`/profile/${post.author?.username}`}>
            <Avatar src={post.author?.profilePicture} size="md" />
          </Link>
          <div>
            <Link to={`/profile/${post.author?.username}`} className="font-semibold text-dark hover:text-primary transition-colors text-sm">
              {post.author?.username}
            </Link>
            <div className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
              🕐 {formatDistanceToNow(new Date(post.createdAt))} ago
            </div>
          </div>
        </div>

        {/* Content */}
        <Link to={`/posts/${post._id}`} className="block">
          <h2 className="text-xl font-heading font-bold mb-2 text-dark group-hover:text-primary transition-colors leading-tight">
            {post.title}
          </h2>

          <div
            className="text-gray-500 text-sm mb-4 line-clamp-2 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />

          {post.image && (
            <div className="mb-4 overflow-hidden rounded-xl w-full aspect-video bg-brand-100">
              <img
                src={`http://localhost:5000${post.image}`}
                alt={post.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            </div>
          )}

          {post.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {post.tags.map((tag, i) => (
                <span key={i} className="px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700 border border-purple-200">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </Link>
      </div>

      {/* Footer */}
      <div className="border-t border-[#E5E3FF] px-5 py-3 bg-brand-50 flex items-center justify-between">
        <div className="flex items-center gap-5 text-gray-400">
          <motion.button
            whileTap={{ scale: 0.8 }}
            onClick={handleLike}
            className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${isLiked ? 'text-pink-500' : 'hover:text-pink-400'}`}
          >
            <Heart className={`w-4 h-4 ${isLiked ? 'fill-pink-500' : ''}`} />
            {likes}
          </motion.button>

          <Link to={`/posts/${post._id}`} className="flex items-center gap-1.5 text-sm font-medium hover:text-purple-500 transition-colors">
            <MessageCircle className="w-4 h-4" />
            {post.commentsCount || 0}
          </Link>
        </div>

        <button className="text-gray-300 hover:text-purple-500 transition-colors">
          <Bookmark className="w-4 h-4" />
        </button>
      </div>
    </motion.article>
  );
};

export default PostCard;
