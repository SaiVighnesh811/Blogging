import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import { Image as ImageIcon, X, Send } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import Loader from '../components/Loader';
import ErrorBoundary from '../components/ErrorBoundary';

const CreatePost = () => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { user, loading } = useContext(AuthContext);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) { setImage(file); setImagePreview(URL.createObjectURL(file)); }
  };

  const handleTagKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const t = tagInput.trim().toLowerCase();
      if (t && !tags.includes(t)) setTags([...tags, t]);
      setTagInput('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !content) { toast.error('Title and content are required'); return; }
    setIsSubmitting(true);
    const fd = new FormData();
    fd.append('title', title);
    fd.append('content', content);
    if (image) fd.append('image', image);
    fd.append('tags', JSON.stringify(tags));
    try {
      const res = await axiosInstance.post('/posts', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Post published! 🚀');
      navigate(`/posts/${res.data.data._id}`);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to publish 😔'); }
    finally { setIsSubmitting(false); }
  };

  if (loading) return <Loader />;
  if (!user) return <div className="text-center py-20 text-gray-400">Loading profile data...</div>;

  return (
    <ErrorBoundary>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="pb-20">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title */}
        <input
          type="text" value={title} onChange={(e) => setTitle(e.target.value)}
          placeholder="Give your story a title... ✍️"
          className="w-full bg-transparent text-3xl md:text-4xl font-heading font-bold text-dark placeholder-gray-300 border-none outline-none focus:ring-0 px-0"
        />

        {/* Tags */}
        <div className="flex flex-wrap gap-2 items-center card-light p-3 rounded-xl">
          <AnimatePresence>
            {tags.map(tag => (
              <motion.span key={tag} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-purple-100 text-purple-700 border border-purple-200">
                #{tag}
                <button type="button" onClick={() => setTags(tags.filter(t => t !== tag))} className="hover:text-red-400 ml-1"><X className="w-3 h-3" /></button>
              </motion.span>
            ))}
          </AnimatePresence>
          <input type="text" value={tagInput} onChange={(e) => setTagInput(e.target.value)} onKeyDown={handleTagKeyDown}
            placeholder="Type a tag & press Enter" className="bg-transparent border-none text-dark text-sm outline-none focus:ring-0 min-w-[180px] px-2 py-1 placeholder-gray-300" />
        </div>

        {/* Image Upload */}
        <AnimatePresence mode="wait">
          {imagePreview ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="relative w-full aspect-video rounded-2xl overflow-hidden card-light group">
              <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
              <button type="button" onClick={() => { setImage(null); setImagePreview(null); }}
                className="absolute top-4 right-4 p-2 bg-white/80 hover:bg-red-50 hover:text-red-500 rounded-full shadow-md transition-colors">
                <X className="w-5 h-5" />
              </button>
            </motion.div>
          ) : (
            <motion.label initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center w-full h-44 border-2 border-dashed border-[#E5E3FF] rounded-2xl cursor-pointer bg-brand-50 hover:bg-brand-100 hover:border-purple-300 transition-all group">
              <ImageIcon className="w-10 h-10 text-gray-300 mb-3 group-hover:text-primary transition-colors" />
              <p className="text-sm border-2 border-dashed border-purple-200 rounded-2xl p-8 text-center cursor-pointer hover:border-purple-500 hover:bg-purple-50 text-gray-400"><span className="text-primary font-medium">Click to upload image</span></p>
              <p className="text-xs text-gray-300 mt-1">PNG, JPG up to 10MB</p>
              <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
            </motion.label>
          )}
        </AnimatePresence>

        {/* Plain Text Editor */}
        <div className="card-light rounded-2xl overflow-hidden p-1 border border-[#E5E3FF] focus-within:border-purple-300 transition-colors">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Tell your story..."
            rows="12"
            className="w-full bg-transparent p-4 outline-none resize-y min-h-[200px] text-dark text-lg"
          />
        </div>

        {/* Submit */}
        <div className="flex justify-end">
          <button type="submit" disabled={isSubmitting}
            className="gradient-btn px-8 py-3 rounded-xl flex items-center gap-2 disabled:opacity-70 text-sm font-semibold">
            {isSubmitting ? 'Publishing...' : 'Publish Story'} <Send className="w-4 h-4" />
          </button>
        </div>
      </form>
    </motion.div>
    </ErrorBoundary>
  );
};

export default CreatePost;
