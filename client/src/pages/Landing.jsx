import { motion } from 'framer-motion';
import { Link, Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const Landing = () => {
  const { user } = useContext(AuthContext);

  // Bug 3 fix: redirect logged-in users to feed
  if (user) return <Navigate to="/feed" replace />;

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.15 } },
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
  };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="min-h-screen bg-[#F8F7FF] overflow-x-hidden"
    >
      {/* HERO — keep dark gradient, it's marketing */}
      <section className="relative bg-gradient-to-br from-[#1a0533] via-[#312e81] to-[#1e1b4b] overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/20 rounded-full blur-[120px] animate-pulse-slow"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-pink-500/20 rounded-full blur-[120px] animate-pulse-slow" style={{ animationDelay: '1.5s' }}></div>

        <div className="relative container mx-auto px-6 pt-28 pb-24 text-center">
          <motion.div variants={containerVariants} initial="hidden" animate="show" className="max-w-3xl mx-auto">
            <motion.div variants={itemVariants} className="inline-flex items-center gap-2 mb-6 px-4 py-1.5 rounded-full border border-white/20 bg-white/10 backdrop-blur-md text-sm font-medium text-white">
              <span className="w-2 h-2 bg-green-400 rounded-full inline-block"></span>
              Now in public beta — join for free
            </motion.div>

            <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-heading font-bold leading-tight mb-6 text-white">
              ✍️ Write. Share. <span className="bg-gradient-to-r from-purple-300 to-pink-300 bg-clip-text text-transparent">Inspire.</span>
            </motion.h1>

            <motion.p variants={itemVariants} className="text-lg text-purple-200 mb-10 max-w-xl mx-auto">
              A modern space where stories come alive 🌟. Connect, share, and build your audience.
            </motion.p>

            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register" className="gradient-btn px-8 py-3.5 rounded-xl text-base font-semibold">
                Get Started 🚀
              </Link>
              <Link to="/login" className="bg-white/10 backdrop-blur-md border border-white/20 text-white px-8 py-3.5 rounded-xl text-base font-semibold hover:bg-white/20 transition-all duration-300">
                Sign In →
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* FEATURES — light background */}
      <section className="bg-white py-24">
        <div className="container mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-heading font-bold text-dark mb-3">Everything you need to write well</h2>
            <p className="text-gray-500">Built for modern creators</p>
          </div>

          <motion.div
            className="grid md:grid-cols-3 gap-8"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-80px' }}
            variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.15 } } }}
          >
            {[
              { icon: '📝', title: 'Rich Blogging', desc: 'Craft beautiful articles with our premium rich-text editor supporting media and embeds.' },
              { icon: '❤️', title: 'Social Interactions', desc: 'Like, comment, follow — engage with brilliant minds across the platform.' },
              { icon: '🌍', title: 'Community Feed', desc: "Endless scrolling discovery of trending topics and new writers you'll love." },
            ].map((card) => (
              <motion.div
                key={card.title}
                variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }}
                className="card-light p-8 hover:shadow-md hover:border-purple-200 hover:-translate-y-1 transition-all duration-300"
              >
                <div className="w-14 h-14 bg-brand-100 rounded-2xl flex items-center justify-center text-3xl mb-5">{card.icon}</div>
                <h3 className="text-lg font-heading font-semibold text-dark mb-2">{card.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{card.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* STATS BAR — light lavender */}
      <section className="bg-[#F1F0FF] border-y border-[#E5E3FF] py-14">
        <motion.div
          className="container mx-auto px-6 flex flex-col md:flex-row justify-center items-center gap-10 text-center"
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          {[
            { stat: '📚 1,000+', label: 'Published Posts' },
            { stat: '👥 500+', label: 'Active Writers' },
            { stat: '❤️ 10,000+', label: 'Reactions Daily' },
          ].map((item, i) => (
            <div key={i} className="px-8">
              <div className="text-3xl font-heading font-bold text-dark mb-1">{item.stat}</div>
              <div className="text-gray-500 text-sm">{item.label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* FOOTER — white */}
      <footer className="bg-white border-t border-[#E5E3FF] py-8 text-center">
        <p className="text-gray-400 text-sm mb-1">© 2026 BlogSphere. All rights reserved.</p>
        <p className="text-gray-300 text-xs">Made with ❤️ using MERN Stack</p>
      </footer>
    </motion.div>
  );
};

export default Landing;
