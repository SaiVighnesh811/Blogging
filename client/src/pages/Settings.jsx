import { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import { AuthContext } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, Image as ImageIcon, Key, AlertTriangle, Save, Loader2, Upload } from 'lucide-react';
import Avatar from '../components/Avatar';

const Settings = () => {
  const { user, setUser, logout, loading } = useContext(AuthContext);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('profile');
  const [profileData, setProfileData] = useState({ username: '', bio: '' });
  const [passData, setPassData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState('');
  
  const [isSubmittingProfile, setIsSubmittingProfile] = useState(false);
  const [isSubmittingAvatar, setIsSubmittingAvatar] = useState(false);
  const [isSubmittingPass, setIsSubmittingPass] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileData({ username: user.username, bio: user.bio || '' });
    }
  }, [user]);

  if (loading) return null;

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setIsSubmittingProfile(true);
    try {
      const { data } = await axiosInstance.put('/users/settings/profile', profileData);
      setUser(data.data);
      toast.success('Profile updated! ✨');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile 😔');
    } finally {
      setIsSubmittingProfile(false);
    }
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleAvatarUpload = async (e) => {
    e.preventDefault();
    if (!avatarFile) return toast.error('No image selected');
    setIsSubmittingAvatar(true);
    try {
      const fd = new FormData();
      fd.append('profilePicture', avatarFile);
      const { data } = await axiosInstance.put('/users/settings/avatar', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setUser(data.data);
      toast.success('Avatar updated! 📸');
      setAvatarFile(null);
      setAvatarPreview(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed 😔');
    } finally {
      setIsSubmittingAvatar(false);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (passData.newPassword !== passData.confirmPassword) {
      return toast.error('New passwords do not match');
    }
    if (passData.newPassword.length < 6) {
      return toast.error('New password must be at least 6 characters');
    }
    setIsSubmittingPass(true);
    try {
      await axiosInstance.put('/users/settings/password', {
        currentPassword: passData.currentPassword,
        newPassword: passData.newPassword
      });
      toast.success('Password changed safely! 🔐');
      setPassData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed 😔');
    } finally {
      setIsSubmittingPass(false);
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    if (deleteConfirm !== user.username) {
      return toast.error('Username confirmation incorrect');
    }
    setIsDeleting(true);
    try {
      await axiosInstance.delete('/users/settings/account', { data: { username: deleteConfirm } });
      toast.success('Account permanently deleted. Goodbye! 👋');
      logout();
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Deletion failed');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="pb-20">
      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Navigation Sidebar */}
        <div className="w-full md:w-64 shrink-0 space-y-2">
          <h2 className="px-4 text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Account Settings</h2>
          
          <button onClick={() => setActiveTab('profile')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'profile' ? 'bg-primary text-white font-semibold shadow-md' : 'text-gray-600 hover:bg-purple-50'}`}>
            <SettingsIcon className="w-5 h-5" /> Edit Profile
          </button>
          
          <button onClick={() => setActiveTab('avatar')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'avatar' ? 'bg-primary text-white font-semibold shadow-md' : 'text-gray-600 hover:bg-purple-50'}`}>
            <ImageIcon className="w-5 h-5" /> Profile Picture
          </button>
          
          <button onClick={() => setActiveTab('password')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'password' ? 'bg-primary text-white font-semibold shadow-md' : 'text-gray-600 hover:bg-purple-50'}`}>
            <Key className="w-5 h-5" /> Change Password
          </button>
          
          <div className="pt-6 mt-6 border-t border-[#E5E3FF]">
            <button onClick={() => setActiveTab('danger')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === 'danger' ? 'bg-red-500 text-white font-semibold shadow-md' : 'text-red-500 hover:bg-red-50'}`}>
              <AlertTriangle className="w-5 h-5" /> Danger Zone
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 max-w-2xl">
          {activeTab === 'profile' && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
              <div className="card-light p-8">
                <h3 className="text-2xl font-heading font-bold text-dark mb-6">Edit Profile</h3>
                <form onSubmit={handleProfileUpdate} className="space-y-6">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">Username</label>
                    <input type="text" value={profileData.username} onChange={e => setProfileData({ ...profileData, username: e.target.value })} className="w-full border border-[#E5E3FF] focus:border-purple-400 focus:ring-2 focus:ring-purple-100 rounded-xl px-4 py-3 text-dark transition-all" required />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">Bio</label>
                    <textarea value={profileData.bio} onChange={e => setProfileData({ ...profileData, bio: e.target.value })} rows="4" className="w-full border border-[#E5E3FF] focus:border-purple-400 focus:ring-2 focus:ring-purple-100 rounded-xl px-4 py-3 text-dark transition-all resize-none" maxLength="200" placeholder="Tell us about yourself..." />
                    <p className="text-xs text-gray-400 mt-2 text-right">{profileData.bio.length}/200</p>
                  </div>
                  <button type="submit" disabled={isSubmittingProfile} className="gradient-btn px-6 py-3 rounded-xl font-semibold flex items-center gap-2 disabled:opacity-70">
                    {isSubmittingProfile ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />} Save Changes
                  </button>
                </form>
              </div>
            </motion.div>
          )}

          {activeTab === 'avatar' && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
              <div className="card-light p-8">
                <h3 className="text-2xl font-heading font-bold text-dark mb-6">Profile Picture</h3>
                <form onSubmit={handleAvatarUpload} className="flex flex-col items-center sm:items-start sm:flex-row gap-8">
                  <div className="shrink-0">
                    <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-[#E5E3FF] shadow-sm relative group bg-brand-50">
                      {avatarPreview ? (
                        <img src={avatarPreview} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full scale-[2.5] origin-top-left"><Avatar src={user.profilePicture} username={user.username} size="sm" /></div>
                      )}
                    </div>
                  </div>
                  <div className="flex-1 space-y-4 text-center sm:text-left">
                    <div>
                      <p className="text-dark font-medium mb-1">Upload a new photo</p>
                      <p className="text-sm text-gray-400">JPG, GIF or PNG. 10MB max.</p>
                    </div>
                    <label className="inline-flex items-center gap-2 cursor-pointer bg-brand-50 hover:bg-brand-100 border border-purple-200 text-primary font-semibold px-4 py-2.5 rounded-lg transition-colors text-sm">
                      <Upload className="w-4 h-4" /> Choose File
                      <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                    </label>
                    <div className="pt-4">
                      <button type="submit" disabled={!avatarFile || isSubmittingAvatar} className="gradient-btn px-6 py-3 rounded-xl font-semibold flex items-center gap-2 disabled:opacity-50">
                        {isSubmittingAvatar ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />} Save Picture
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </motion.div>
          )}

          {activeTab === 'password' && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
              <div className="card-light p-8">
                <h3 className="text-2xl font-heading font-bold text-dark mb-6">Change Password</h3>
                <form onSubmit={handlePasswordUpdate} className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">Current Password</label>
                    <input type="password" value={passData.currentPassword} onChange={e => setPassData({ ...passData, currentPassword: e.target.value })} className="w-full border border-[#E5E3FF] focus:border-purple-400 focus:ring-2 focus:ring-purple-100 rounded-xl px-4 py-3 text-dark transition-all" required />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">New Password</label>
                    <input type="password" value={passData.newPassword} onChange={e => setPassData({ ...passData, newPassword: e.target.value })} className="w-full border border-[#E5E3FF] focus:border-purple-400 focus:ring-2 focus:ring-purple-100 rounded-xl px-4 py-3 text-dark transition-all" required minLength="6" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">Confirm New Password</label>
                    <input type="password" value={passData.confirmPassword} onChange={e => setPassData({ ...passData, confirmPassword: e.target.value })} className="w-full border border-[#E5E3FF] focus:border-purple-400 focus:ring-2 focus:ring-purple-100 rounded-xl px-4 py-3 text-dark transition-all" required minLength="6" />
                  </div>
                  <button type="submit" disabled={isSubmittingPass || !passData.currentPassword} className="gradient-btn px-6 py-3 rounded-xl font-semibold flex items-center gap-2 disabled:opacity-70 mt-2">
                    {isSubmittingPass ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />} Update Password
                  </button>
                </form>
              </div>
            </motion.div>
          )}

          {activeTab === 'danger' && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
              <div className="card-light p-8 border-t-4 border-red-500">
                <div className="flex items-center gap-3 text-red-500 mb-4">
                  <AlertTriangle className="w-8 h-8" />
                  <h3 className="text-2xl font-heading font-bold">Danger Zone</h3>
                </div>
                <p className="text-gray-600 mb-6 bg-red-50 p-4 rounded-xl border border-red-100 text-sm leading-relaxed">
                  Deleting your account is permanent. All your posts, comments, likes, and data will be wiped from our servers immediately. This action cannot be undone.
                </p>
                <form onSubmit={handleDeleteAccount} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wide">
                      Type <span className="text-red-500 font-black">"{user.username}"</span> to confirm
                    </label>
                    <input type="text" value={deleteConfirm} onChange={e => setDeleteConfirm(e.target.value)} placeholder={user.username} className="w-full border border-[#E5E3FF] focus:border-red-400 focus:ring-2 focus:ring-red-100 rounded-xl px-4 py-3 text-dark transition-all" required />
                  </div>
                  <button type="submit" disabled={isDeleting || deleteConfirm !== user.username} className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-colors disabled:opacity-50">
                    {isDeleting ? <Loader2 className="w-5 h-5 animate-spin" /> : <AlertTriangle className="w-5 h-5" />}
                    Delete Account Permanently
                  </button>
                </form>
              </div>
            </motion.div>
          )}
        </div>

      </div>
    </motion.div>
  );
};

export default Settings;
