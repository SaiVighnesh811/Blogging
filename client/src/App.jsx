import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar';
import Landing from './pages/Landing';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import PostDetail from './pages/PostDetail';
import CreatePost from './pages/CreatePost';
import EditPost from './pages/EditPost';
import Settings from './pages/Settings';
import SearchPage from './pages/SearchPage';
import PrivateRoute from './components/PrivateRoute';
import { Toaster } from 'react-hot-toast';

const PUBLIC_ROUTES = ['/', '/login', '/register'];

function App() {
  const location = useLocation();
  const hideNavbar = PUBLIC_ROUTES.includes(location.pathname);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7FF]">
      {!hideNavbar && <Navbar />}
      <main className={`flex-grow ${!hideNavbar ? 'pt-16' : ''}`}>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            {/* Public routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected routes */}
            <Route element={<PrivateRoute />}>
              <Route path="/feed" element={
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                  <Home />
                </div>
              } />
              <Route path="/posts/:id" element={
                <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
                  <PostDetail />
                </div>
              } />
              <Route path="/create" element={
                <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
                  <CreatePost />
                </div>
              } />
              <Route path="/posts/:id/edit" element={
                <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
                  <EditPost />
                </div>
              } />
              <Route path="/profile/:username" element={<Profile />} />
              <Route path="/settings" element={
                <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
                  <Settings />
                </div>
              } />
              <Route path="/search" element={<SearchPage />} />
            </Route>

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AnimatePresence>
      </main>

      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#FFFFFF',
            color: '#1F1235',
            border: '1px solid #E5E3FF',
            borderRadius: '12px',
            boxShadow: '0 4px 24px rgba(124,58,237,0.1)',
          },
          duration: 3000,
        }}
      />
    </div>
  );
}

export default App;
