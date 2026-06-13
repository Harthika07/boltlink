import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { checkPassword } from '../utils/api';
import { Zap, Lock, ShieldAlert, ArrowRight, ShieldCheck, Clock } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import toast from 'react-hot-toast';

const PreviewPage = () => {
  const { shortCode } = useParams();
  
  // States
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [password, setPassword] = useState('');
  const [pwdError, setPwdError] = useState('');
  const [pwdLoading, setPwdLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState('');

  // Initial load checks if password is required and grabs domain info
  useEffect(() => {
    const checkInitialState = async () => {
      try {
        setLoading(true);
        // Call check-password with empty password to check if protected
        const res = await checkPassword(shortCode, '');
        setStats(res);
      } catch (err) {
        console.error(err);
        toast.error('Failed to resolve short link details');
      } finally {
        setLoading(false);
      }
    };

    if (shortCode) {
      checkInitialState();
    }
  }, [shortCode]);

  // Expiry Countdown Timer
  useEffect(() => {
    if (!stats?.expiryDate) return;
    const target = new Date(stats.expiryDate).getTime();
    
    const updateTimer = () => {
      const now = new Date().getTime();
      const difference = target - now;
      
      if (difference <= 0) {
        setTimeLeft('Link Has Expired');
      } else {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);
        
        setTimeLeft(`${days}d ${hours}h ${minutes}m ${seconds}s remaining`);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    
    return () => clearInterval(interval);
  }, [stats]);

  const handleUnlock = async (e) => {
    e.preventDefault();
    if (!password) {
      setPwdError('Please enter a password');
      return;
    }

    try {
      setPwdLoading(true);
      setPwdError('');
      const res = await checkPassword(shortCode, password);
      
      if (res.valid) {
        toast.success('Access granted! Redirecting...');
        // Redirect through server route to log stats, passing password in query string
        const redirectUrl = `http://localhost:5000/api/url/r/${shortCode}?password=${encodeURIComponent(password)}`;
        window.location.href = redirectUrl;
      } else {
        setPwdError(res.error || 'Wrong password');
        toast.error('Access denied');
      }
    } catch (err) {
      console.error(err);
      setPwdError('Authentication failed');
    } finally {
      setPwdLoading(false);
    }
  };

  const handleContinueDirect = () => {
    // Redirect through the redirect endpoint
    const redirectUrl = `http://localhost:5000/api/url/r/${shortCode}`;
    window.location.href = redirectUrl;
  };

  const isExpired = stats?.expiryDate && new Date(stats.expiryDate) < new Date();

  return (
    <div className="min-h-screen bg-darkBg text-white flex flex-col justify-between">
      {/* Branded Header */}
      <header className="border-b border-gray-950 bg-cardBg px-6 py-4">
        <div className="max-w-xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2 text-xl font-bold tracking-wider text-white">
            <span className="text-electricBlue">BoltLink</span>
            <Zap className="w-5 h-5 text-hotPink fill-hotPink animate-pulse" />
          </Link>
          <span className="text-[10px] uppercase tracking-widest font-mono text-gray-500 font-bold">Preview Page</span>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-grow flex flex-col justify-center items-center px-4 py-10">
        <div className="max-w-md w-full bg-cardBg border border-electricBlue/40 p-6 shadow-neon-blue space-y-6 relative">
          
          {loading ? (
            <div className="py-10">
              <LoadingSpinner />
            </div>
          ) : !stats ? (
            <div className="text-center space-y-4">
              <p className="text-red-500 font-bold uppercase tracking-wider">Failed to resolve short code</p>
              <Link to="/" className="bolt-btn py-2 px-6 text-sm inline-block">
                Go Home
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              
              {/* Warnings Banner if status is dead or slow */}
              {stats.linkStatus === 'dead' && (
                <div className="bg-red-950/40 border border-red-500 p-3 flex items-start space-x-2 text-xs text-red-400">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>WARNING: This destination URL is currently flagged as DEAD. The destination server may be offline or unreachable.</span>
                </div>
              )}
              {stats.linkStatus === 'slow' && (
                <div className="bg-yellow-950/40 border border-yellow-500 p-3 flex items-start space-x-2 text-xs text-yellow-400">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>WARNING: This destination URL is currently flagged as SLOW. Response times are high.</span>
                </div>
              )}

              {/* Destination info */}
              <div className="text-center space-y-2">
                <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest block font-mono">
                  You are about to visit
                </span>
                <p className="text-xl font-bold text-white font-mono border-b border-gray-900 pb-3 break-all">
                  {stats.domain || 'Unknown Destination'}
                </p>
              </div>

              {/* Expiry Countdown */}
              {stats.expiryDate && (
                <div className="bg-black/40 border border-gray-950 p-3 flex items-center justify-center space-x-2 text-xs text-gray-300 font-mono">
                  <Clock className="w-4 h-4 text-hotPink" />
                  <span className={isExpired ? 'text-red-500 font-bold' : ''}>
                    {timeLeft}
                  </span>
                </div>
              )}

              {/* Locked/Unlocked States */}
              {isExpired ? (
                <div className="text-center py-4 text-red-500 font-bold uppercase tracking-widest font-mono text-sm">
                  This Link Has Expired
                </div>
              ) : stats.requiresPassword ? (
                /* Password Form */
                <form onSubmit={handleUnlock} className="space-y-4 pt-2">
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center">
                      <Lock className="w-3.5 h-3.5 mr-1 text-electricBlue" />
                      Password Required
                    </label>
                    <input
                      type="password"
                      placeholder="Enter link password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full p-3 bolt-input text-sm font-mono text-center"
                      disabled={pwdLoading}
                    />
                    {pwdError && (
                      <p className="text-xs text-red-500 font-mono font-semibold pt-1 text-center">
                        {pwdError}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 px-6 bolt-btn-secondary text-xs font-bold uppercase tracking-widest flex items-center justify-center"
                    disabled={pwdLoading}
                  >
                    Unlock Link 🔒
                  </button>
                </form>
              ) : (
                /* Regular click-through button */
                <div className="pt-2">
                  <button
                    onClick={handleContinueDirect}
                    className="w-full py-3 px-6 bolt-btn text-xs font-bold uppercase tracking-widest flex items-center justify-center"
                  >
                    Continue to Destination
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </button>
                </div>
              )}

            </div>
          )}

        </div>
      </main>

      {/* Branded Footer */}
      <footer className="border-t border-gray-950 bg-[#070707] py-6 text-center text-xs text-gray-500 tracking-wider">
        Safe Redirection via <span className="text-electricBlue font-bold">BoltLink ⚡</span>
      </footer>
    </div>
  );
};

export default PreviewPage;
