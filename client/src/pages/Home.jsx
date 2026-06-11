import { useState, useEffect, useContext } from 'react';
import axiosInstance from '../api/axiosInstance';
import PostCard from '../components/PostCard';
import Avatar from '../components/Avatar';
import { AuthContext } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { TrendingUp, Users } from 'lucide-react';
import Loader from '../components/Loader';

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const { user, setUser } = useContext(AuthContext);

  useEffect(() => {
    if (!user) return;
    // Refresh user data from server so counts are always fresh
    axiosInstance.get('/auth/me').then(res => {
      if (res.data?.data) setUser(res.data.data);
    }).catch(() => {});
    setLoading(true);
    setPage(1);
    setHasMore(true);
    fetchPosts(1, true);
  }, [user?._id]);

  const fetchPosts = async (pageNum, reset = false) => {
    try {
      const res = await axiosInstance.get(`/posts?page=${pageNum}&limit=5`);
      // Backend returns: { success, count, pagination, data: [array of posts] }
      const fetchedPosts = Array.isArray(res.data.data) ? res.data.data : [];

      if (reset || pageNum === 1) {
        setPosts(fetchedPosts);
      } else {
        setPosts(prev => [...prev, ...fetchedPosts]);
      }

      if (fetchedPosts.length < 5) setHasMore(false);
    } catch (error) {
      console.error('Feed error:', error);
      toast?.error('Failed to load posts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop + 100 >=
        document.documentElement.scrollHeight
      ) {
        if (hasMore && !loading) {
          const nextPage = page + 1;
          setPage(nextPage);
          fetchPosts(nextPage);
        }
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasMore, loading, page]);

  if (!user) return <Loader />;

  const SkeletonCard = () => (
    <div className="card-light p-5 animate-pulse">
      <div className="flex gap-3 mb-4">
        <div className="w-12 h-12 rounded-full shimmer-bg"></div>
        <div className="flex-1 space-y-2 py-1">
          <div className="h-4 shimmer-bg rounded w-1/4"></div>
          <div className="h-3 shimmer-bg rounded w-1/6"></div>
        </div>
      </div>
      <div className="space-y-3">
        <div className="h-6 shimmer-bg rounded w-3/4"></div>
        <div className="h-4 shimmer-bg rounded"></div>
        <div className="h-4 shimmer-bg rounded w-5/6"></div>
      </div>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen"
    >
      <div className="flex flex-col lg:flex-row gap-8">

        {/* Left Sidebar — reads directly from AuthContext so it stays in sync */}
        <div className="hidden lg:block w-64 shrink-0 space-y-5">
          <Link to={`/profile/${user?.username}`} className="block card-light p-6 text-center hover:border-purple-200 transition-colors">
            <Avatar src={user?.profilePicture} username={user?.username} size="lg" className="mx-auto mb-3" />
            <h2 className="text-lg font-heading font-bold text-dark">{user?.username}</h2>
            <p className="text-sm text-purple-600 mb-4">@{user?.username}</p>
            <div className="flex justify-center gap-6 text-sm border-t border-[#E5E3FF] pt-4">
              <div>
                <div className="font-bold text-dark text-lg">{user?.followers?.length || 0}</div>
                <div className="text-gray-400 text-xs">Followers</div>
              </div>
              <div>
                <div className="font-bold text-dark text-lg">{user?.following?.length || 0}</div>
                <div className="text-gray-400 text-xs">Following</div>
              </div>
            </div>
          </Link>

          <div className="card-light p-5">
            <div className="flex items-center gap-2 mb-4 text-dark font-heading font-semibold text-sm">
              <TrendingUp className="w-4 h-4 text-primary" /> Trending Tags
            </div>
            <div className="flex flex-wrap gap-2">
              {['technology', 'design', 'react', 'lifestyle'].map(tag => (
                <span
                  key={tag}
                  className="px-3 py-1.5 rounded-lg bg-brand-100 hover:bg-brand-200 cursor-pointer transition-colors text-xs font-medium text-purple-700 border border-brand-200"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Main Feed */}
        <div className="flex-1 space-y-5 min-w-0">
          {loading && posts.length === 0 ? (
            <>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </>
          ) : posts.length === 0 ? (
            <div className="card-light p-12 text-center text-gray-400">
              <div className="text-5xl mb-4">📝</div>
              <p className="text-lg font-medium text-gray-500">No posts yet</p>
              <p className="text-sm mt-1">Be the first to share your story!</p>
              <Link to="/create" className="inline-block mt-4 gradient-btn px-6 py-2 rounded-xl text-sm">
                Write a post
              </Link>
            </div>
          ) : (
            posts.map(post => <PostCard key={post._id} post={post} />)
          )}

          {loading && posts.length > 0 && <SkeletonCard />}

          {!hasMore && posts.length > 0 && (
            <div className="text-center py-8 text-gray-400 text-sm font-medium">
              You've caught up! 🎉
            </div>
          )}
        </div>

        {/* Right Sidebar */}
        <div className="hidden xl:block w-72 shrink-0">
          <div className="card-light p-6 sticky top-24">
            <div className="flex items-center gap-2 mb-5 text-dark font-heading font-semibold text-sm">
              <Users className="w-4 h-4 text-blue-500" /> Suggested Writers
            </div>
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full shimmer-bg"></div>
                    <div className="space-y-1">
                      <div className="h-3 w-20 shimmer-bg rounded"></div>
                      <div className="h-2 w-14 shimmer-bg rounded"></div>
                    </div>
                  </div>
                  <button className="text-xs font-semibold px-3 py-1.5 rounded-full border border-primary text-primary hover:bg-brand-100 transition-colors">
                    Follow
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </motion.div>
  );
};

export default Home;
