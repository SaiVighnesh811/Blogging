import { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import { AuthContext } from '../context/AuthContext';
import Avatar from '../components/Avatar';
import toast from 'react-hot-toast';
import { Heart, MessageCircle, Trash2, Edit2, ArrowLeft, Send } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';
import Loader from '../components/Loader';

const PostDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentsOpen, setCommentsOpen] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Track which comment is being deleted for inline confirmation
  const [deletingCommentId, setDeletingCommentId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchPost();
  }, [id]);

  const fetchPost = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get(`/posts/${id}`);
      const { post: postData, comments: commentData } = res.data.data;
      setPost(postData);
      // Sort oldest first so newest appears at bottom
      const sorted = [...(commentData || [])].sort(
        (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
      );
      setComments(sorted);
    } catch {
      toast.error('Failed to load post');
      navigate('/feed');
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!user) return toast.error('Please log in to like posts');
    const isLiked = post.likes.includes(user._id);
    // Optimistic update
    setPost(prev => ({
      ...prev,
      likes: isLiked
        ? prev.likes.filter(uid => uid !== user._id)
        : [...prev.likes, user._id],
    }));
    try {
      await axiosInstance.post(`/posts/${id}/like`);
      if (!isLiked) toast('Liked! ❤️', { icon: '❤️' });
    } catch {
      // Revert on failure
      fetchPost();
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this post permanently?')) return;
    try {
      await axiosInstance.delete(`/posts/${id}`);
      toast.success('Post deleted');
      navigate('/feed');
    } catch {
      toast.error('Failed to delete post');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    if (!user) return toast.error('Please log in to comment');
    setIsSubmitting(true);
    try {
      const res = await axiosInstance.post(`/comments/${id}`, { text: commentText });
      const newComment = res.data.data;
      // Append to bottom (oldest first ordering)
      setComments(prev => [...prev, newComment]);
      setCommentText('');
      toast.success('Comment added! 💬');
    } catch {
      toast.error('Failed to add comment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    setIsDeleting(true);
    try {
      await axiosInstance.delete(`/comments/${commentId}`);
      setComments(prev => prev.filter(c => c._id !== commentId));
      toast.success('Comment deleted');
      setDeletingCommentId(null);
    } catch {
      toast.error('Failed to delete comment');
      setDeletingCommentId(null);
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) return <Loader />;
  if (!post) return null;

  const isAuthor = user && post.author._id === user._id;
  const isLiked = user && post.likes.includes(user._id);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pb-20"
    >
      <button
        onClick={() => navigate(-1)}
        className="mb-6 flex items-center gap-2 text-gray-400 hover:text-primary transition-colors text-sm font-medium"
      >
        <ArrowLeft className="w-4 h-4" /> Back to feed
      </button>

      {post.image && (
        <div className="w-full aspect-[21/9] rounded-2xl overflow-hidden mb-8 shadow-lg">
          <img
            src={`http://localhost:5000${post.image}`}
            alt={post.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="bg-white rounded-2xl border border-[#E5E3FF] shadow-sm p-6 md:p-10 mb-8">
        {post.tags?.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-5">
            {post.tags.map((tag, i) => (
              <span
                key={i}
                className="px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700 border border-purple-200"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        <h1 className="text-4xl md:text-5xl font-heading font-bold mb-6 text-dark leading-tight">
          {post.title}
        </h1>

        <div className="flex items-center justify-between border-b border-[#E5E3FF] pb-6 mb-8">
          <div className="flex items-center gap-4">
            <Link to={`/profile/${post.author.username}`}>
              <Avatar src={post.author.profilePicture} username={post.author.username} size="lg" />
            </Link>
            <div>
              <Link
                to={`/profile/${post.author.username}`}
                className="font-semibold text-dark hover:text-primary transition-colors"
              >
                {post.author.username}
              </Link>
              <div className="text-sm text-gray-400">
                {formatDistanceToNow(new Date(post.createdAt))} ago
              </div>
            </div>
          </div>

          {isAuthor && (
            <div className="flex items-center gap-2">
              <Link
                to={`/posts/${post._id}/edit`}
                className="p-2 text-gray-400 hover:text-primary bg-brand-50 rounded-xl transition-colors"
              >
                <Edit2 className="w-4 h-4" />
              </Link>
              <button
                onClick={handleDelete}
                className="p-2 text-gray-400 hover:text-red-500 bg-brand-50 rounded-xl transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <div
          className="prose prose-lg max-w-none text-gray-700 leading-relaxed mb-10"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

        <div className="flex items-center gap-4 justify-center border-t border-[#E5E3FF] pt-8">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleLike}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold border transition-colors ${
              isLiked
                ? 'bg-pink-50 text-pink-500 border-pink-200'
                : 'bg-brand-50 text-gray-500 border-[#E5E3FF] hover:border-pink-200 hover:text-pink-400'
            }`}
          >
            <Heart className={`w-5 h-5 ${isLiked ? 'fill-pink-500' : ''}`} />
            {post.likes.length} Likes
          </motion.button>

          <button
            onClick={() => setCommentsOpen(!commentsOpen)}
            className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold border bg-brand-50 text-gray-500 border-[#E5E3FF] hover:border-purple-200 hover:text-primary transition-colors"
          >
            <MessageCircle className="w-5 h-5" /> {comments.length} Comments
          </button>
        </div>
      </div>

      <AnimatePresence>
        {commentsOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <h3 className="text-xl font-heading font-bold mb-5 text-dark">
              Discussion ({comments.length})
            </h3>

            {user ? (
              <form onSubmit={handleAddComment} className="mb-8 relative">
                <Avatar
                  src={user?.profilePicture}
                  username={user?.username}
                  size="md"
                  className="absolute left-4 top-4"
                />
                <textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Write a comment... 💬"
                  className="w-full bg-white border border-[#E5E3FF] focus:border-purple-400 focus:ring-2 focus:ring-purple-100 rounded-2xl py-4 pl-16 pr-16 text-dark placeholder-gray-300 outline-none resize-none h-24 text-sm transition-all"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleAddComment(e);
                    }
                  }}
                />
                <button
                  type="submit"
                  disabled={!commentText.trim() || isSubmitting}
                  className="absolute right-4 bottom-4 p-2 gradient-btn rounded-xl disabled:opacity-40"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <div className="mb-8 p-4 bg-brand-50 rounded-2xl text-center text-sm text-gray-500 border border-purple-100">
                Please{' '}
                <Link to="/login" className="text-primary font-semibold hover:underline">
                  log in
                </Link>{' '}
                to join the discussion.
              </div>
            )}

            <div className="space-y-4">
              <AnimatePresence>
                {comments.length > 0 ? (
                  comments.map((comment) => {
                    const isCommentAuthor = user && comment.author?._id === user._id;
                    const canDelete = isCommentAuthor;
                    const showConfirm = deletingCommentId === comment._id;
  
                    return (
                      <motion.div
                        key={comment._id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, scale: 0.95, height: 0, marginBottom: 0, overflow: 'hidden' }}
                        className="bg-[#F8F7FF] rounded-xl border border-[#E5E3FF] p-5 relative group"
                      >
                        <div className="flex gap-4">
                          <Link to={`/profile/${comment.author?.username}`}>
                            <Avatar
                              src={comment.author?.profilePicture}
                              username={comment.author?.username}
                              size="md"
                            />
                          </Link>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <div className="flex items-center gap-2">
                                <Link
                                  to={`/profile/${comment.author?.username}`}
                                  className="font-semibold text-sm text-dark hover:text-primary"
                                >
                                  {comment.author?.username}
                                </Link>
                                <span className="text-xs text-gray-400 mt-0.5">
                                  {formatDistanceToNow(new Date(comment.createdAt))} ago
                                </span>
                              </div>
                            </div>
                            <p className="text-gray-600 text-sm leading-relaxed">{comment.text}</p>
                          </div>
                        </div>
  
                        {/* Inline Delete Button & Confirmation */}
                        {canDelete && (
                          <div className="absolute top-4 right-4 flex items-center justify-end">
                            {showConfirm ? (
                              <div className="flex items-center gap-2 bg-white px-2 py-1.5 rounded-lg shadow-sm border border-red-100">
                                <span className="text-xs font-semibold text-gray-500 mr-1">Delete?</span>
                                <button
                                  disabled={isDeleting}
                                  onClick={() => handleDeleteComment(comment._id)}
                                  className="text-xs font-bold px-2.5 py-1 rounded-md bg-red-50 text-red-600 hover:bg-red-500 hover:text-white transition-colors disabled:opacity-50"
                                >
                                  {isDeleting ? '...' : 'Confirm'}
                                </button>
                                <button
                                  disabled={isDeleting}
                                  onClick={() => setDeletingCommentId(null)}
                                  className="text-xs font-bold px-2.5 py-1 rounded-md bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors disabled:opacity-50"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => setDeletingCommentId(comment._id)}
                                className="text-gray-300 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all p-1.5 rounded-lg hover:bg-red-50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        )}
                      </motion.div>
                    );
                  })
                ) : (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-10 text-gray-400 text-sm">
                    No comments yet. Be the first! 💬
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default PostDetail;
