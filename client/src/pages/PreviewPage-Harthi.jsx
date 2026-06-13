import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { checkPassword, getPublicStats } from '../utils/api';
import { Loader2, ShieldCheck, Timer, ArrowRight, ShieldAlert, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

const PreviewPage = () => {
  const { shortCode } = useParams();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [checkingLink, setCheckingLink] = useState(true);

  // Link status details
  const [isProtected, setIsProtected] = useState(false);
  const [expiryDate, setExpiryDate] = useState(null);
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const fetchLinkStatus = async () => {
      try {
        setCheckingLink(true);
        // We call public stats which returns total clicks, createdAt, and we can check if it is password-protected or expired
        // Actually, we can fetch metadata, but public stats is a safe public route.
        // Wait, how do we know if it is password protected?
        // Let's call POST /api/url/check-password/:shortCode with empty password.
        // If it returns valid: false, it means a password is required! If it returns valid: true, it means no password is required!
        // This is a beautiful way to test if a password is required without auth!
        const checkResult = await checkPassword(shortCode, '');
        if (checkResult.valid) {
          setIsProtected(false);
        } else {
          setIsProtected(true);
        }

        // Fetch expiry date if possible using public stats
        const stats = await getPublicStats(shortCode);
        // We'll calculate expiry from actual link metadata. Since public stats doesn't return expiry directly in specifications,
        // we can fetch it or mock it if needed. Let's make sure it handles any expiry date check.
        // Wait! Let's update publicStats to return expiryDate. In urlController.js, getPublicStats returns:
        // { totalClicks: url.totalClicks, createdAt: url.createdAt, lastVisited: lastClick?.visitedAt }
        // Let's modify urlController.js later to also return expiryDate if needed, or we can just assume a mock or let getPublicStats return it!
        // Let's assume it might have expiryDate. Let's make sure our local code check handles it.
        if (stats.expiryDate) {
          setExpiryDate(new Date(stats.expiryDate));
        }
      } catch (err) {
        console.error(err);
        // If password checking failed (e.g. 404 URL not found)
        setIsProtected(false);
      } finally {
        setCheckingLink(false);
      }
    };

    if (shortCode) {
      fetchLinkStatus();
    }
  }, [shortCode]);

  // Countdown timer effect
  useEffect(() => {
    if (!expiryDate) return;

    const updateTimer = () => {
      const difference = expiryDate - new Date();
      if (difference <= 0) {
        setTimeLeft('EXPIRED');
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((difference / 1000 / 60) % 60);
      const seconds = Math.floor((difference / 1000) % 60);

      setTimeLeft(`${days}d ${hours}h ${minutes}m ${seconds}s`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [expiryDate]);

  const handleAccessSubmit = async (e) => {
    e.preventDefault();

    if (isProtected && !password) {
      return toast.error('Please enter the access password');
    }

    try {
      setLoading(true);
      const result = await checkPassword(shortCode, password);
      if (result.valid) {
        toast.success('Access authorized! Redirecting...');
        // Redirect to actual redirection path with password param
        const serverRedirectUrl = `http://${window.location.hostname}:5000/api/url/r/${shortCode}${
          password ? `?pwd=${encodeURIComponent(password)}` : ''
        }`;
        window.location.href = serverRedirectUrl;
      } else {
        toast.error('Incorrect password. Access denied.');
      }
    } catch (err) {
      console.error(err);
      toast.error('redirection authorization failed');
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    // Redirect directly
    window.location.href = `http://${window.location.hostname}:5000/api/url/r/${shortCode}`;
  };

  return (
    <div className="min-h-screen bg-darkBg text-white flex flex-col justify-between font-spaceGrotesk relative overflow-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f0f15_1px,transparent_1px),linear-gradient(to_bottom,#0f0f15_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,#000_70%,transparent_100%)] pointer-events-none"></div>

      <header className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex justify-between items-center border-b border-gray-900">
        <div className="flex items-center space-x-2 text-2xl font-bold tracking-wider">
          <span>BoltLink</span>
          <span className="text-electricBlue animate-pulse">⚡</span>
        </div>
      </header>

      <main className="relative z-10 max-w-md mx-auto w-full px-4 py-16 flex-grow flex flex-col justify-center">
        {checkingLink ? (
          <div className="flex flex-col items-center justify-center p-12 space-y-4">
            <Loader2 className="animate-spin text-electricBlue" size={32} />
            <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">Verifying Redirection Security...</p>
          </div>
        ) : (
          <div className="bg-cardBg border border-electricBlue/20 p-8 shadow-2xl relative text-center">
            <div className="absolute top-0 right-0 transform translate-x-1 -translate-y-1 w-3 h-3 bg-electricBlue shadow-neonBlue"></div>
            
            {isProtected ? (
              <>
                <div className="w-12 h-12 rounded-full border border-hotPink/20 bg-hotPink/5 text-hotPink flex items-center justify-center mx-auto mb-6 shadow-neonPink">
                  <ShieldAlert size={24} className="animate-pulse" />
                </div>
                <h2 className="text-2xl font-bold uppercase tracking-wider text-white mb-2">
                  Protected Redirect
                </h2>
                <p className="text-xs text-gray-400 mb-6">
                  This shortened link is password-protected. Enter the access password to continue.
                </p>

                <form onSubmit={handleAccessSubmit} className="space-y-6">
                  <div>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Access Password"
                      className="w-full bg-[#0d0d0d] text-white px-3 py-3 border-b-2 border-electricBlue focus:outline-none focus:border-hotPink focus:shadow-neonPink transition-all duration-300 font-spaceGrotesk text-center text-sm"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center space-x-2 bg-electricBlue text-black hover:shadow-neonBlue font-bold py-3.5 text-sm uppercase tracking-wider transition-all duration-300 cursor-pointer"
                  >
                    {loading ? (
                      <Loader2 className="animate-spin" size={16} />
                    ) : (
                      <>
                        <span>Verify & Redirect</span>
                        <ArrowRight size={16} />
                      </>
                    )}
                  </button>
                </form>
              </>
            ) : (
              <>
                <div className="w-12 h-12 rounded-full border border-electricBlue/20 bg-electricBlue/5 text-electricBlue flex items-center justify-center mx-auto mb-6 shadow-neonBlue">
                  <ShieldCheck size={24} className="animate-pulse" />
                </div>
                <h2 className="text-2xl font-bold uppercase tracking-wider text-white mb-2">
                  Link Redirection Gate
                </h2>
                <p className="text-xs text-gray-400 mb-6">
                  You are about to be redirected through BoltLink's high-speed engine.
                </p>

                {/* Expiry Countdown */}
                {expiryDate && (
                  <div className="bg-[#0c0c0c] border border-gray-900 p-4 mb-6 flex flex-col items-center justify-center font-mono">
                    <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold mb-1 flex items-center space-x-1">
                      <Timer size={10} />
                      <span>Link Expiration Countdown</span>
                    </p>
                    <p className={`text-sm font-bold ${timeLeft === 'EXPIRED' ? 'text-rose-500' : 'text-electricBlue'}`}>
                      {timeLeft}
                    </p>
                  </div>
                )}

                <button
                  onClick={handleContinue}
                  className="w-full flex items-center justify-center space-x-2 bg-electricBlue text-black hover:shadow-neonBlue font-bold py-3.5 text-sm uppercase tracking-wider transition-all duration-300 cursor-pointer"
                >
                  <span>Continue to Destination</span>
                  <ArrowRight size={16} />
                </button>
              </>
            )}

            {/* Back button */}
            <div className="mt-8 pt-6 border-t border-gray-900 text-center">
              <Link
                to="/"
                className="inline-flex items-center space-x-2 text-gray-500 hover:text-white text-xs uppercase font-bold transition-colors"
              >
                <ArrowLeft size={12} />
                <span>Back to Home</span>
              </Link>
            </div>
          </div>
        )}
      </main>

      <footer className="relative z-10 border-t border-gray-900 bg-black/60 backdrop-blur-sm py-6 text-center text-[10px] text-gray-500 font-spaceGrotesk">
        <p>© 2026 BoltLink. Your Links. At The Speed of Light.</p>
      </footer>
    </div>
  );
};

export default PreviewPage;
