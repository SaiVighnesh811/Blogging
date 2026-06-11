import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Mail, Lock, User, AtSign, CheckCircle2, Loader2 } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [isLoading, setIsLoading] = useState(false);
  const { register, user } = useContext(AuthContext);
  const navigate = useNavigate();

  if (user) return <Navigate to="/feed" replace />;

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const getStrength = () => {
    const len = formData.password.length;
    if (len === 0) return { w: '0%', color: 'bg-transparent', label: '' };
    if (len < 6) return { w: '33%', color: 'bg-red-400', label: 'Weak' };
    if (len < 10) return { w: '66%', color: 'bg-yellow-400', label: 'Medium' };
    return { w: '100%', color: 'bg-green-500', label: 'Strong' };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { username, email, password, confirmPassword } = formData;
    if (!username || !email || !password) { toast.error('Please fill in all required fields'); return; }
    if (password !== confirmPassword) { toast.error('Passwords do not match'); return; }
    setIsLoading(true);
    const success = await register(username, email, password);
    setIsLoading(false);
    if (success) navigate('/feed');
  };

  const strength = getStrength();
  const particles = ['🎨', '🚀', '✨', '🔥'];

  return (
    // Bug 2 fix: h-screen w-full overflow-hidden, no top padding
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="flex h-screen w-full overflow-hidden"
    >
      {/* LEFT PANEL — dark gradient */}
      <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-[#0f2027] via-[#203a43] to-[#2c5364] relative overflow-hidden text-white p-12 flex-col justify-between">
        {particles.map((emoji, i) => (
          <motion.div
            key={i}
            animate={{ y: [0, -25, 0], opacity: [0.3, 0.8, 0.3] }}
            transition={{ duration: 3.5 + i * 0.4, repeat: Infinity, delay: i * 0.25 }}
            className="absolute text-3xl"
            style={{ top: `${15 + i * 18}%`, left: `${15 + i * 15}%` }}
          >
            {emoji}
          </motion.div>
        ))}

        <div className="z-10">
          <Link to="/" className="text-2xl font-heading font-bold bg-gradient-to-r from-teal-300 to-sky-300 bg-clip-text text-transparent">
            ✨ BlogSphere
          </Link>
          <p className="text-teal-200 mt-2">Join thousands of creators</p>
        </div>

        <div className="z-10 flex flex-col gap-5 my-8">
          {['Create Profile 🎨', 'Write Stories ✍️', 'Connect Globally 🌍'].map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + i * 0.2 }}
              className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-6 py-4 text-white font-semibold text-center shadow-lg"
            >
              {step}
            </motion.div>
          ))}
        </div>
      </div>

      {/* RIGHT PANEL — white */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white overflow-y-auto">
        <motion.div
          initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
          transition={{ type: 'spring', damping: 20 }}
          className="w-full max-w-md py-8"
        >
          <div className="text-center mb-8">
            <h1 className="text-3xl font-heading font-bold text-dark mb-2">Create your account ✨</h1>
            <p className="text-gray-500 text-sm">
              Already have an account?{' '}
              <Link to="/login" className="text-primary hover:text-brand-600 font-medium">Sign in →</Link>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {[
              { icon: <User />, name: 'username', placeholder: 'Username', type: 'text', required: true },
              { icon: <Mail />, name: 'email', placeholder: 'Email address', type: 'email', required: true },
            ].map(({ icon, name, placeholder, type, required }) => (
              <div key={name} className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5">{icon}</span>
                <input
                  type={type} name={name} placeholder={placeholder} required={required}
                  value={formData[name]} onChange={handleChange}
                  className="w-full border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-100 rounded-xl py-3 pl-12 pr-4 text-dark placeholder-gray-300 outline-none transition-all text-sm"
                />
              </div>
            ))}

            <div className="relative">
              <Lock className="absolute left-4 top-3.5 text-gray-400 w-5 h-5" />
              <input
                type="password" name="password" placeholder="Password" required
                value={formData.password} onChange={handleChange}
                className="w-full border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-100 rounded-xl py-3 pl-12 pr-4 text-dark placeholder-gray-300 outline-none transition-all text-sm"
              />
              <div className="mt-2 h-1 bg-gray-100 rounded overflow-hidden">
                <div className={`h-full transition-all duration-300 ${strength.color}`} style={{ width: strength.w }}></div>
              </div>
              {strength.label && <p className="text-xs mt-1 text-gray-400">Password strength: <span className="font-medium">{strength.label}</span></p>}
            </div>

            <div className="relative">
              <CheckCircle2 className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="password" name="confirmPassword" placeholder="Confirm Password" required
                value={formData.confirmPassword} onChange={handleChange}
                className="w-full border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-100 rounded-xl py-3 pl-12 pr-4 text-dark placeholder-gray-300 outline-none transition-all text-sm"
              />
            </div>

            <button
              type="submit" disabled={isLoading}
              className="w-full gradient-btn py-3 rounded-xl flex items-center justify-center mt-2 disabled:opacity-70 text-sm"
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Create Account'}
            </button>
          </form>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Register;
