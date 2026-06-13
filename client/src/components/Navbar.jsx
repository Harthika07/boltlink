import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, LayoutDashboard, Link2 } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Get user's first letter for avatar
  const userInitial = user && user.name ? user.name.charAt(0).toUpperCase() : 'U';

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="border-b border-electricBlue bg-[#0a0a0a]/90 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo Brand */}
          <div className="flex items-center">
            <Link to="/dashboard" className="flex items-center space-x-2 text-2xl font-bold font-spaceGrotesk text-white tracking-wider">
              <span>BoltLink</span>
              <span className="text-electricBlue animate-pulse">⚡</span>
            </Link>
          </div>

          {/* Links Center */}
          <div className="hidden md:flex space-x-8">
            <Link
              to="/dashboard"
              className={`flex items-center space-x-1 px-3 py-2 text-sm font-medium font-spaceGrotesk border-b-2 transition-all duration-300 ${
                isActive('/dashboard')
                  ? 'border-electricBlue text-electricBlue'
                  : 'border-transparent text-gray-400 hover:text-white hover:border-gray-500'
              }`}
            >
              <LayoutDashboard size={16} />
              <span>Dashboard</span>
            </Link>
          </div>

          {/* User Profile & Logout Right */}
          <div className="flex items-center space-x-4">
            {user && (
              <div className="flex items-center space-x-3">
                {/* Avatar */}
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-electricBlue to-hotPink flex items-center justify-center text-black font-bold font-spaceGrotesk border border-black shadow-[0_0_10px_rgba(0,180,255,0.4)]">
                  {userInitial}
                </div>
                <span className="hidden sm:inline text-sm font-spaceGrotesk font-medium text-gray-300">
                  {user.name}
                </span>
              </div>
            )}
            
            <button
              onClick={handleLogout}
              className="flex items-center space-x-1 px-3 py-1.5 border border-hotPink text-hotPink hover:bg-hotPink hover:text-black hover:shadow-neonPink transition-all duration-300 font-spaceGrotesk text-sm font-bold duration-300 cursor-pointer"
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
