import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { registerUser } from '../utils/api';
import { Zap, Loader2, Mail, Lock, User, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const { login } = useAuth();
  const navigate = useNavigate();

  const validateForm = () => {
    const newErrors = {};
    if (!name.trim()) {
      newErrors.name = 'Full name is required';
    }

    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email address is invalid';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setLoading(true);
      const data = await registerUser(name, email, password);
      login(data.user, data.token);
      toast.success(`Welcome, ${data.user.name}! Your account has been registered.`);
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'Registration failed. Email may already be in use.';
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-darkBg text-white flex flex-col md:flex-row font-spaceGrotesk overflow-hidden">
      {/* Back to Home Button */}
      <Link
        to="/"
        className="absolute top-6 left-6 flex items-center space-x-2 text-gray-400 hover:text-white transition-colors duration-300 z-20 text-sm font-bold uppercase tracking-wider"
      >
        <ArrowLeft size={16} />
        <span>Back Home</span>
      </Link>

      {/* Left panel (Blue panel branding) */}
      <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-[#021020] via-black to-[#0c0015] border-r border-electricBlue/20 p-12 flex-col justify-between relative overflow-hidden">
        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/4 w-72 h-72 rounded-full bg-electricBlue/5 filter blur-[100px] animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 rounded-full bg-hotPink/5 filter blur-[100px] animate-pulse"></div>

        <div>
          <div className="flex items-center space-x-2 text-3xl font-extrabold tracking-wider mb-6">
            <span>BoltLink</span>
            <span className="text-electricBlue animate-pulse">⚡</span>
          </div>
          <h2 className="text-4xl font-extrabold tracking-tight uppercase leading-tight max-w-md text-white mb-6">
            Join the URL redirection <span className="text-hotPink">revolution</span>.
          </h2>
          <p className="text-gray-400 text-base leading-relaxed max-w-sm">
            Create an account to gain full access to custom link aliases, password protection walls, automated health checker pings, and bulk imports.
          </p>
        </div>

        <div className="border-t border-gray-900 pt-8 flex items-center space-x-3 text-xs text-gray-500 font-bold uppercase tracking-widest">
          <Zap size={14} className="text-electricBlue" />
          <span>BoltLink Redirection Engine v1.0.0</span>
        </div>
      </div>

      {/* Right panel (Dark form panel) */}
      <div className="flex-grow flex items-center justify-center p-8 md:p-16 z-10 relative bg-darkBg">
        {/* Background Grid Accent */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#09090c_1px,transparent_1px),linear-gradient(to_bottom,#09090c_1px,transparent_1px)] bg-[size:3rem_3rem] pointer-events-none"></div>

        <div className="w-full max-w-md bg-cardBg border border-gray-800 p-8 shadow-2xl relative animate-fadeIn">
          <div className="mb-8">
            <h3 className="text-2xl font-bold uppercase tracking-wider text-white">
              Create Account
            </h3>
            <p className="text-xs text-gray-400 mt-1">
              Set up your developer profile to begin creating links.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Full Name Field */}
            <div>
              <label className="block text-xs font-bold text-electricBlue tracking-wider uppercase mb-2">
                Full Name
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">
                  <User size={16} />
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full bg-[#0d0d0d] text-white pl-10 pr-3 py-3 border-b-2 border-electricBlue focus:outline-none focus:border-hotPink focus:shadow-neonPink transition-all duration-300 font-spaceGrotesk text-sm"
                  required
                />
              </div>
              {errors.name && (
                <p className="text-rose-400 text-xs mt-1.5 font-bold uppercase">{errors.name}</p>
              )}
            </div>

            {/* Email Field */}
            <div>
              <label className="block text-xs font-bold text-electricBlue tracking-wider uppercase mb-2">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">
                  <Mail size={16} />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full bg-[#0d0d0d] text-white pl-10 pr-3 py-3 border-b-2 border-electricBlue focus:outline-none focus:border-hotPink focus:shadow-neonPink transition-all duration-300 font-spaceGrotesk text-sm"
                  required
                />
              </div>
              {errors.email && (
                <p className="text-rose-400 text-xs mt-1.5 font-bold uppercase">{errors.email}</p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-xs font-bold text-electricBlue tracking-wider uppercase mb-2">
                Create Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">
                  <Lock size={16} />
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full bg-[#0d0d0d] text-white pl-10 pr-3 py-3 border-b-2 border-electricBlue focus:outline-none focus:border-hotPink focus:shadow-neonPink transition-all duration-300 font-spaceGrotesk text-sm"
                  required
                />
              </div>
              {errors.password && (
                <p className="text-rose-400 text-xs mt-1.5 font-bold uppercase">{errors.password}</p>
              )}
            </div>

            {/* Register Trigger */}
            <button
              type="submit"
              disabled={loading}
              style={{
                backgroundColor: '#00b4ff',
                color: '#000000',
                fontWeight: 'bold',
                padding: '12px 24px',
                width: '100%',
                cursor: 'pointer',
                border: 'none',
                fontSize: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
              className="hover:shadow-neonBlue transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wider font-spaceGrotesk"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={16} />
                  <span>Registering...</span>
                </>
              ) : (
                <>
                  <Zap size={16} />
                  <span>Sign Up Account</span>
                </>
              )}
            </button>
          </form>

          {/* Redirect to Login */}
          <div className="mt-8 pt-6 border-t border-gray-900 text-center text-xs">
            <span className="text-gray-500">Already registered? </span>
            <Link
              to="/login"
              className="text-hotPink hover:underline font-bold uppercase tracking-wider ml-1"
            >
              System Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
