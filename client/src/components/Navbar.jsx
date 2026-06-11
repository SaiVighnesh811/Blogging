import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useContext, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import Avatar from './Avatar';
import NotificationBell from './NotificationBell';
import { Edit3, LogOut, Menu, X, User as UserIcon, Settings as SettingsIcon, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setDropdownOpen(false);
  };

  return (
    <>
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-[#E5E3FF] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">

            {/* Logo */}
            <Link to="/feed" className="text-2xl font-heading font-bold gradient-text tracking-wide hover:opacity-80 transition-opacity">
              ✨ BlogSphere
            </Link>

            {/* Desktop Right Side */}
            <div className="hidden sm:flex items-center gap-5">
              <Link
                to="/search"
                className="flex items-center justify-center p-2 text-gray-500 hover:text-primary hover:bg-brand-50 rounded-full transition-colors"
                title="Search Users"
              >
                <Search className="w-5 h-5" />
              </Link>

              <Link
                to="/create"
                className="flex items-center gap-2 text-sm font-semibold text-white gradient-btn px-4 py-2 rounded-xl"
              >
                <Edit3 className="w-4 h-4" /> Write
              </Link>

              <NotificationBell />

              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-2 focus:outline-none ring-2 ring-transparent hover:ring-purple-200 rounded-full transition-all"
                >
                  <Avatar src={user?.profilePicture} size="sm" />
                </button>

                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-3 w-48 card-light rounded-xl shadow-xl py-2 overflow-hidden"
                    >
                      <Link
                        to={`/profile/${user?.username}`}
                        className="flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-brand-50 transition-colors"
                        onClick={() => setDropdownOpen(false)}
                      >
                        <UserIcon className="w-4 h-4 text-gray-400" /> My Profile
                      </Link>
                      <Link
                        to="/settings"
                        className="flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-brand-50 transition-colors"
                        onClick={() => setDropdownOpen(false)}
                      >
                        <SettingsIcon className="w-4 h-4 text-gray-400" /> Settings
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-500 hover:bg-red-50 transition-colors text-left"
                      >
                        <LogOut className="w-4 h-4" /> Log out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Mobile */}
            <div className="flex sm:hidden">
              <button onClick={() => setMobileMenuOpen(true)} className="text-gray-600 hover:text-purple-600">
                <Menu className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/30 z-50 backdrop-blur-sm sm:hidden"
            />
            <motion.div
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 w-[250px] h-full bg-white border-l border-[#E5E3FF] z-50 sm:hidden flex flex-col shadow-2xl"
            >
              <div className="p-4 flex justify-between items-center border-b border-[#E5E3FF]">
                <span className="font-heading font-bold gradient-text">Menu</span>
                <button onClick={() => setMobileMenuOpen(false)}><X className="text-gray-400" /></button>
              </div>
              <div className="p-4 flex flex-col gap-4">
                <Link to="/search" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 text-gray-700 font-medium hover:text-purple-600">
                  <Search className="w-5 h-5" /> Search
                </Link>
                <Link to="/create" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 text-gray-700 font-medium hover:text-purple-600">
                  <Edit3 className="w-5 h-5" /> Write
                </Link>
                <Link to={`/profile/${user?.username}`} onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 text-gray-700 font-medium hover:text-purple-600">
                  <UserIcon className="w-5 h-5" /> My Profile
                </Link>
                <Link to="/settings" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 text-gray-700 font-medium hover:text-purple-600">
                  <SettingsIcon className="w-5 h-5" /> Settings
                </Link>
                <button onClick={handleLogout} className="flex items-center gap-3 text-red-500 font-medium text-left">
                  <LogOut className="w-5 h-5" /> Log out
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
