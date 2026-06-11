import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, Loader2 } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login, user } = useContext(AuthContext);
  const navigate = useNavigate();

  if (user) return <Navigate to="/feed" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) { toast.error('Please fill in all fields'); return; }
    setIsLoading(true);
    const success = await login(email, password);
    setIsLoading(false);
    if (success) navigate('/feed');
  };

  const particles = ['✍️', '📖', '💡', '🌟'];

  return (
    // Bug 2 fix: h-screen, w-full, no top padding
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="flex h-screen w-full overflow-hidden"
    >
      {/* LEFT PANEL — dark gradient, intentional contrast */}
      <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-[#1a0533] to-[#312e81] relative overflow-hidden text-white p-12 flex-col justify-between">
        {particles.map((emoji, i) => (
          <motion.div
            key={i}
            animate={{ y: [0, -20, 0], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 4 + i * 0.5, repeat: Infinity, delay: i * 0.3 }}
            className="absolute text-3xl"
            style={{ top: `${15 + i * 20}%`, left: `${10 + i * 18}%` }}
          >
            {emoji}
          </motion.div>
        ))}

        <div className="z-10 relative">
          <Link to="/" className="text-2xl font-heading font-bold bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent">
            ✨ BlogSphere
          </Link>
          <p className="text-purple-200 mt-2">Where every story matters</p>
        </div>

        <motion.div
          animate={{ y: [-10, 10, -10] }}
          transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
          className="z-10 self-center flex-grow flex items-center justify-center my-8"
        >
          <div className="w-52 h-52 border border-white/20 rounded-full flex items-center justify-center bg-white/10 backdrop-blur-sm">
            <div className="text-6xl">🚀</div>
          </div>
        </motion.div>

        <div className="z-10 space-y-3">
          {[
            { q: 'This platform changed how I write.', a: 'Sarah J.' },
            { q: 'The community here is unmatched.', a: 'Mark T.' },
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ x: -40, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.4 + i * 0.2 }}
              className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-4 text-sm"
            >
              <p className="italic text-purple-100">"{item.q}"</p>
              <p className="text-purple-300 font-semibold mt-1">— {item.a}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* RIGHT PANEL — clean white */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <motion.div
          initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
          transition={{ type: 'spring', damping: 20 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-10">
            <h1 className="text-3xl font-heading font-bold text-dark mb-2">Welcome back 👋</h1>
            <p className="text-gray-500 text-sm">
              Don't have an account?{' '}
              <Link to="/register" className="text-primary hover:text-brand-600 font-medium">Sign up →</Link>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="email" placeholder="Email address" value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-100 rounded-xl py-3 pl-12 pr-4 text-dark placeholder-gray-300 outline-none transition-all text-sm"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type={showPassword ? 'text' : 'password'} placeholder="Password" value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-100 rounded-xl py-3 pl-12 pr-12 text-dark placeholder-gray-300 outline-none transition-all text-sm"
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center text-gray-500 cursor-pointer gap-2">
                <input type="checkbox" className="rounded border-gray-300 text-primary focus:ring-purple-200" />
                Remember me
              </label>
              <a href="#" className="text-primary hover:text-brand-600 font-medium">Forgot password?</a>
            </div>

            <button
              type="submit" disabled={isLoading}
              className="w-full gradient-btn py-3 rounded-xl flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed text-sm"
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Log In'}
            </button>
          </form>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Login;
