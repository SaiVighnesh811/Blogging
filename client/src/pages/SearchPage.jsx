import { useState, useEffect, useContext } from 'react';
import axiosInstance from '../api/axiosInstance';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Search as SearchIcon, UserPlus, Check, Frown } from 'lucide-react';
import toast from 'react-hot-toast';
import Avatar from '../components/Avatar';
import { motion, AnimatePresence } from 'framer-motion';

const SearchPage = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const { user, setUser } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUsers = async () => {
      const trimmedQuery = query.trim();
      if (trimmedQuery.length < 1) {
        setResults([]);
        setHasSearched(false);
        setLoading(false);
        return;
      }
      
      try {
        setLoading(true);
        const res = await axiosInstance.get(`/users/search?q=${encodeURIComponent(trimmedQuery)}`);
        setResults(res.data.data);
        setHasSearched(true);
      } catch (err) {
        console.error('Search error', err);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(() => {
      fetchUsers();
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  const handleFollow = async (e, targetUserId) => {
    e.stopPropagation();
    try {
      const res = await axiosInstance.post(`/users/${targetUserId}/follow`);
      const { following } = res.data.data;
      setUser(prev => ({ ...prev, following }));
      
      const isNowFollowing = following.includes(targetUserId);
      toast.success(isNowFollowing ? 'Following user!' : 'Unfollowed user');
    } catch (err) {
      toast.error('Failed to change follow status');
    }
  };

  const SkeletonCard = () => (
    <div className="flex items-center justify-between p-5 card-light animate-pulse">
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-full shimmer-bg"></div>
        <div className="space-y-2">
          <div className="w-32 h-4 rounded shimmer-bg"></div>
          <div className="w-48 h-3 rounded shimmer-bg"></div>
        </div>
      </div>
      <div className="w-24 h-9 rounded-xl shimmer-bg"></div>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 pb-20">
      <h1 className="text-3xl font-heading font-bold text-dark mb-6">Discover People</h1>
      
      {/* Search Input */}
      <div className="relative mb-8">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <SearchIcon className="h-6 w-6 text-primary" />
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for username or bio..."
          className="w-full pl-12 pr-4 py-4 card-light text-lg text-dark placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-200 transition-shadow"
          autoFocus
        />
      </div>

      {/* Results */}
      <div className="space-y-4">
        {loading ? (
          <>
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </>
        ) : hasSearched && results.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card-light text-center py-16">
            <Frown className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-dark">No users found</h3>
            <p className="text-gray-400 text-sm">We couldn't find anyone matching that description.</p>
          </motion.div>
        ) : (
          <AnimatePresence>
            {results.map(result => {
              const amIFollowing = user?.following?.includes(result._id);
              const isMe = user?._id === result._id;

              return (
                <motion.div
                  key={result._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  onClick={() => navigate(`/profile/${result.username}`)}
                  className="flex items-center justify-between p-5 card-light cursor-pointer hover:border-purple-200 hover:shadow-md transition-all group"
                >
                  <div className="flex items-center flex-1 min-w-0 pr-4">
                    <Avatar className="shrink-0" src={result.profilePicture} username={result.username} size="lg" />
                    <div className="ml-4 truncate">
                      <h4 className="text-base font-semibold text-dark group-hover:text-primary transition-colors truncate">{result.username}</h4>
                      {result.bio && (
                        <p className="text-sm text-gray-500 truncate">{result.bio}</p>
                      )}
                      <p className="text-xs text-gray-400 mt-1">{result.followers?.length || 0} Followers</p>
                    </div>
                  </div>

                  {!isMe && (
                    <button
                      onClick={(e) => handleFollow(e, result._id)}
                      className={`flex items-center gap-1.5 shrink-0 px-4 py-2 rounded-xl text-sm font-semibold transition-all shadow-sm ${
                        amIFollowing 
                        ? 'bg-purple-100 text-purple-700 hover:bg-red-50 hover:text-red-600' 
                        : 'gradient-btn text-white'
                      }`}
                    >
                      {amIFollowing ? (
                        <>
                          <Check className="w-4 h-4" /> Following
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-4 h-4" /> Follow
                        </>
                      )}
                    </button>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};

export default SearchPage;
