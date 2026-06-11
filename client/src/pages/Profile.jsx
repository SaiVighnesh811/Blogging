import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import { AuthContext } from '../context/AuthContext';
import Avatar from '../components/Avatar';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { Edit2, Heart, MessageCircle, X, SearchX } from 'lucide-react';
import { Link } from 'react-router-dom';
import Loader from '../components/Loader';

const Profile = () => {
  const { username } = useParams();
  const { user: currentUser, setUser } = useContext(AuthContext);
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [activeTab, setActiveTab] = useState('posts');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Optimistic follow states
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);

  const [showEditModal, setShowEditModal] = useState(false);
  const [modalType, setModalType] = useState(null); // 'followers' or 'following'

  useEffect(() => { fetchProfile(); }, [username]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      const profileRes = await axiosInstance.get(`/users/username/${username}`);
      const profileData = profileRes.data.data;
      
      const postsRes = await axiosInstance.get(`/users/${profileData._id}/posts`);
      
      setProfile(profileData);
      setPosts(postsRes.data.data || []);
      setFollowersCount(profileData.followers?.length || 0);

      if (currentUser) {
        setIsFollowing(profileData.followers?.some(f => f._id === currentUser._id || f === currentUser._id) || false);
      }
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async () => {
    const prevFollowing = isFollowing;
    setIsFollowing(!prevFollowing);
    setFollowersCount(c => prevFollowing ? c - 1 : c + 1);

    try {
      const res = await axiosInstance.post(`/users/${profile._id}/follow`);
      // Sync AuthContext so the feed sidebar following count updates immediately
      if (currentUser && res.data?.data?.following !== undefined) {
        setUser(prev => ({ ...prev, following: res.data.data.following }));
      }
      toast(prevFollowing ? 'Unfollowed 👋' : 'Following! 🎉', { icon: prevFollowing ? '👋' : '🎉' });
    } catch {
      // Revert optimistic update
      setIsFollowing(prevFollowing);
      setFollowersCount(c => prevFollowing ? c + 1 : c - 1);
      toast.error('Action failed 😔');
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-[#F8F7FF] pb-20 animate-pulse">
      <div className="w-full h-56 md:h-72 bg-purple-200/50"></div>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 relative -mt-16">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-8 gap-4">
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5">
            <div className="w-32 h-32 rounded-full bg-white flex-shrink-0">
               <div className="w-full h-full rounded-full border-4 border-white bg-purple-200/50"></div>
            </div>
            <div className="text-center sm:text-left mb-2 space-y-2">
              <div className="h-8 w-48 bg-purple-200/50 rounded-lg"></div>
              <div className="h-4 w-64 bg-purple-200/50 rounded-lg"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (error || !profile) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] bg-[#F8F7FF] text-center px-4">
      <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-6 shadow-sm border border-[#E5E3FF]">
        <SearchX className="w-10 h-10 text-gray-300" />
      </div>
      <div className="text-4xl mb-4">😕</div>
      <h2 className="text-2xl font-heading font-bold text-dark mb-2">Profile not found</h2>
      <p className="text-gray-500 mb-6">This user doesn't exist or couldn't be loaded.</p>
      <button onClick={() => navigate('/feed')} className="px-6 py-2.5 gradient-btn rounded-xl font-semibold shadow-sm hover:shadow-md transition-all">
        Go to Feed
      </button>
    </div>
  );

  const isOwn = currentUser && currentUser._id === profile._id;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="min-h-screen bg-[#F8F7FF] pb-20">
      {/* Cover Photo */}
      <div className="w-full h-56 md:h-72 bg-gradient-to-r from-purple-500 to-pink-400 overflow-hidden relative">
        {profile.coverPhoto && (
          <img src={`http://localhost:5000${profile.coverPhoto}`} alt="Cover" className="w-full h-full object-cover" />
        )}
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 relative -mt-16">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-8 gap-4">
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5">
            <Avatar src={profile.profilePicture} username={profile.username} size="xl" className="border-4 border-white shadow-xl bg-white" />
            <div className="text-center sm:text-left mb-2">
              <h1 className="text-2xl font-heading font-bold text-dark">{profile.username}</h1>
              <p className="text-gray-500 mt-1 max-w-sm text-sm">{profile.bio || 'No bio yet.'}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 mb-2 flex-wrap justify-center">
            <div className="card-light flex gap-6 px-5 py-3 text-center text-sm">
              <div 
                onClick={() => setModalType('followers')} 
                className="cursor-pointer hover:bg-purple-50 rounded-lg px-2 py-1 transition-colors group"
              >
                <div className="font-bold text-dark text-xl group-hover:text-primary transition-colors">{followersCount}</div>
                <div className="text-gray-400 text-xs tracking-wide">FOLLOWERS</div>
              </div>
              <div className="w-px bg-[#E5E3FF] my-1"></div>
              <div 
                onClick={() => setModalType('following')} 
                className="cursor-pointer hover:bg-purple-50 rounded-lg px-2 py-1 transition-colors group"
              >
                <div className="font-bold text-dark text-xl group-hover:text-primary transition-colors">{profile.following?.length || 0}</div>
                <div className="text-gray-400 text-xs tracking-wide">FOLLOWING</div>
              </div>
            </div>

            {isOwn ? (
              <button onClick={() => setShowEditModal(true)} className="p-3 card-light hover:shadow-md hover:border-purple-200 text-gray-500 hover:text-primary rounded-xl transition-all">
                <Edit2 className="w-5 h-5" />
              </button>
            ) : (
              <button 
                onClick={handleFollow} 
                className={`px-8 py-3 rounded-xl font-semibold text-sm transition-all shadow-sm ${isFollowing ? 'bg-white text-gray-700 border border-[#E5E3FF] hover:border-red-200 hover:text-red-500 hover:bg-red-50' : 'gradient-btn text-white hover:shadow-md hover:-translate-y-0.5'}`}
              >
                {isFollowing ? 'Following ✓' : 'Follow +'}
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-6 border-b border-[#E5E3FF] mb-8">
          {['posts', 'liked'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`pb-3 text-sm font-semibold capitalize relative transition-colors ${activeTab === tab ? 'text-primary' : 'text-gray-400 hover:text-gray-600'}`}>
              {tab === 'posts' ? 'Posts 📝' : 'Liked ❤️'}
              {activeTab === tab && <motion.div layoutId="profileTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />}
            </button>
          ))}
        </div>

        {/* Masonry Grid */}
        {activeTab === 'posts' && (
          posts.length === 0 ? (
            <div className="text-center py-12 text-gray-400 text-sm">No posts yet.</div>
          ) : (
            <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
              {posts.map((post, i) => (
                <motion.div
                  key={post._id}
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="relative group rounded-xl overflow-hidden card-light break-inside-avoid"
                >
                  {post.image ? (
                    <img src={`http://localhost:5000${post.image}`} alt={post.title} className="w-full h-auto" />
                  ) : (
                    <div className="p-5 bg-brand-50">
                      <h3 className="font-heading font-bold text-dark text-base mb-1 line-clamp-2">{post.title}</h3>
                      <div className="text-xs text-gray-400 line-clamp-3" dangerouslySetInnerHTML={{ __html: post.content }} />
                    </div>
                  )}
                  <Link to={`/posts/${post._id}`} className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                    {post.image && <h3 className="text-white font-bold text-sm mb-2 line-clamp-2">{post.title}</h3>}
                    <div className="flex items-center gap-3 text-white text-xs font-semibold">
                      <span className="flex items-center gap-1"><Heart className="w-4 h-4 fill-white" /> {post.likes?.length || 0}</span>
                      <span className="flex items-center gap-1"><MessageCircle className="w-4 h-4" /> {post.commentsCount || 0}</span>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )
        )}
      </div>

      <AnimatePresence>
        {showEditModal && (
          <EditProfileModal profile={profile} onClose={() => setShowEditModal(false)} onUpdate={() => { setShowEditModal(false); fetchProfile(); }} />
        )}
        {modalType && (
          <UserListModal 
            title={modalType} 
            users={modalType === 'followers' ? profile.followers : profile.following} 
            onClose={() => setModalType(null)} 
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const EditProfileModal = ({ profile, onClose, onUpdate }) => {
  const [bio, setBio] = useState(profile.bio || '');
  const [avatar, setAvatar] = useState(null);
  const [cover, setCover] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('bio', bio);
      if (avatar) fd.append('profilePicture', avatar);
      if (cover) fd.append('coverPhoto', cover);
      await axiosInstance.put(`/users/${profile._id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Profile updated! ✨');
      onUpdate();
    } catch { toast.error('Update failed'); }
    finally { setIsSubmitting(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-md card-light p-8 relative z-10 shadow-2xl shadow-purple-100"
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-brand-50 transition-colors"><X className="w-5 h-5" /></button>
        <h2 className="text-xl font-heading font-bold mb-6 text-dark">Edit Profile</h2>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">Cover Photo</label>
            <input type="file" onChange={(e) => setCover(e.target.files[0])} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-brand-100 file:text-primary hover:file:bg-brand-200" accept="image/*" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">Profile Picture</label>
            <input type="file" onChange={(e) => setAvatar(e.target.files[0])} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-brand-100 file:text-primary hover:file:bg-brand-200" accept="image/*" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5 uppercase tracking-wide">Bio</label>
            <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows="3" className="w-full border border-[#E5E3FF] focus:border-purple-400 focus:ring-2 focus:ring-purple-100 rounded-xl px-4 py-3 text-dark placeholder-gray-300 outline-none transition-all text-sm resize-none" />
          </div>
          <button type="submit" disabled={isSubmitting} className="w-full gradient-btn py-3 rounded-xl text-sm">
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

const UserListModal = ({ title, users, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-sm card-light p-6 relative z-10 shadow-2xl shadow-purple-100 flex flex-col max-h-[80vh]"
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-heading font-bold text-dark capitalize">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-brand-50 transition-colors"><X className="w-5 h-5" /></button>
        </div>
        
        <div className="overflow-y-auto pr-2 space-y-3 flex-1">
          {!users || users.length === 0 ? (
            <div className="text-center text-sm text-gray-400 py-8">No users found.</div>
          ) : (
            users.map(u => (
              <div key={u._id} className="flex items-center justify-between p-2 hover:bg-brand-50 rounded-xl transition-colors">
                <Link to={`/profile/${u.username}`} onClick={onClose} className="flex items-center gap-3">
                  <Avatar src={u.profilePicture} username={u.username} size="sm" />
                  <span className="text-sm font-semibold text-dark hover:text-primary transition-colors">{u.username}</span>
                </Link>
              </div>
            ))
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default Profile;
